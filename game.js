import * as THREE from 'three';

// Game state
let scene, camera, renderer;
let player, enemies = [], bullets = [], explosions = [];
let score = 0, health = 100, wave = 1;
let keys = {};
let mouse = { x: 0, y: 0 };
let gameRunning = true;
let enemySpawnTimer = 0;

// Initialize game
function init() {
    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000033, 50, 500);
    
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 15, 30);
    camera.lookAt(0, 0, 0);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Ground
    const groundGeometry = new THREE.PlaneGeometry(1000, 1000, 50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x001a33,
        wireframe: true 
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -5;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // Stars background
    const starsGeometry = new THREE.BufferGeometry();
    const starsPositions = [];
    for (let i = 0; i < 1000; i++) {
        starsPositions.push(
            (Math.random() - 0.5) * 1000,
            Math.random() * 200,
            (Math.random() - 0.5) * 1000
        );
    }
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsPositions, 3));
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 1 });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    
    // Player
    createPlayer();
    
    // Event listeners
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
    window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', shoot);
    
    // Start game loop
    animate();
}

function createPlayer() {
    const playerGroup = new THREE.Group();
    
    // Fuselage
    const fuselageGeometry = new THREE.CylinderGeometry(0.5, 0.5, 4, 8);
    const fuselageMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    const fuselage = new THREE.Mesh(fuselageGeometry, fuselageMaterial);
    fuselage.rotation.z = Math.PI / 2;
    fuselage.castShadow = true;
    playerGroup.add(fuselage);
    
    // Wings
    const wingGeometry = new THREE.BoxGeometry(6, 0.2, 1.5);
    const wingMaterial = new THREE.MeshStandardMaterial({ color: 0x00cc00 });
    const wings = new THREE.Mesh(wingGeometry, wingMaterial);
    wings.position.y = 0;
    wings.castShadow = true;
    playerGroup.add(wings);
    
    // Tail
    const tailGeometry = new THREE.BoxGeometry(0.2, 1, 1);
    const tail = new THREE.Mesh(tailGeometry, wingMaterial);
    tail.position.set(-2, 0.5, 0);
    tail.castShadow = true;
    playerGroup.add(tail);
    
    player = playerGroup;
    player.position.set(0, 5, 0);
    scene.add(player);
}

function createEnemy() {
    const enemyGroup = new THREE.Group();
    
    const size = 1 + Math.random() * 0.5;
    
    // Fuselage
    const fuselageGeometry = new THREE.ConeGeometry(size * 0.5, size * 2, 6);
    const fuselageMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const fuselage = new THREE.Mesh(fuselageGeometry, fuselageMaterial);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.castShadow = true;
    enemyGroup.add(fuselage);
    
    // Wings
    const wingGeometry = new THREE.BoxGeometry(size * 3, 0.1, size * 0.8);
    const wingMaterial = new THREE.MeshStandardMaterial({ color: 0xcc0000 });
    const wings = new THREE.Mesh(wingGeometry, wingMaterial);
    wings.castShadow = true;
    enemyGroup.add(wings);
    
    // Random spawn position
    const angle = Math.random() * Math.PI * 2;
    const distance = 50 + Math.random() * 50;
    enemyGroup.position.set(
        Math.cos(angle) * distance,
        3 + Math.random() * 10,
        Math.sin(angle) * distance
    );
    
    enemyGroup.userData = {
        speed: 0.05 + Math.random() * 0.05 + wave * 0.01,
        health: 1 + Math.floor(wave / 3)
    };
    
    scene.add(enemyGroup);
    enemies.push(enemyGroup);
}

function shoot() {
    if (!gameRunning) return;
    
    const bulletGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const bulletMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
    
    bullet.position.copy(player.position);
    bullet.position.y += 0.5;
    
    // Direction towards mouse position
    const direction = new THREE.Vector3(mouse.x, 0, mouse.y).normalize();
    bullet.userData = {
        velocity: direction.multiplyScalar(1.5),
        lifetime: 100
    };
    
    scene.add(bullet);
    bullets.push(bullet);
}

function createExplosion(position) {
    const particleCount = 20;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = position.x;
        positions[i * 3 + 1] = position.y;
        positions[i * 3 + 2] = position.z;
        
        velocities.push(new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5
        ));
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ 
        color: 0xff6600, 
        size: 0.5,
        transparent: true,
        opacity: 1
    });
    
    const explosion = new THREE.Points(geometry, material);
    explosion.userData = { velocities, lifetime: 30 };
    
    scene.add(explosion);
    explosions.push(explosion);
}

function updatePlayer() {
    const speed = keys['shift'] ? 0.3 : 0.15;
    
    if (keys['w']) player.position.z -= speed;
    if (keys['s']) player.position.z += speed;
    if (keys['a']) player.position.x -= speed;
    if (keys['d']) player.position.x += speed;
    if (keys[' ']) player.position.y = Math.min(player.position.y + 0.1, 15);
    
    // Tilt based on movement
    player.rotation.z = -player.position.x * 0.02;
    player.rotation.x = player.position.z * 0.02;
    
    // Keep in bounds
    player.position.x = Math.max(-100, Math.min(100, player.position.x));
    player.position.z = Math.max(-100, Math.min(100, player.position.z));
}

function updateEnemies() {
    enemies.forEach((enemy, index) => {
        // Move towards player
        const direction = new THREE.Vector3()
            .subVectors(player.position, enemy.position)
            .normalize();
        
        enemy.position.add(direction.multiplyScalar(enemy.userData.speed));
        enemy.lookAt(player.position);
        
        // Check collision with player
        if (enemy.position.distanceTo(player.position) < 3) {
            health -= 10;
            createExplosion(enemy.position);
            scene.remove(enemy);
            enemies.splice(index, 1);
            updateUI();
            
            if (health <= 0) {
                gameOver();
            }
        }
        
        // Remove if too far
        if (enemy.position.length() > 200) {
            scene.remove(enemy);
            enemies.splice(index, 1);
        }
    });
}

function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        bullet.position.add(bullet.userData.velocity);
        bullet.userData.lifetime--;
        
        if (bullet.userData.lifetime <= 0) {
            scene.remove(bullet);
            bullets.splice(i, 1);
            continue;
        }
        
        // Check collision with enemies
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (bullet.position.distanceTo(enemy.position) < 2) {
                enemy.userData.health--;
                
                if (enemy.userData.health <= 0) {
                    score += 10 * wave;
                    createExplosion(enemy.position);
                    scene.remove(enemy);
                    enemies.splice(j, 1);
                }
                
                scene.remove(bullet);
                bullets.splice(i, 1);
                updateUI();
                break;
            }
        }
    }
}

function updateExplosions() {
    for (let i = explosions.length - 1; i >= 0; i--) {
        const explosion = explosions[i];
        const positions = explosion.geometry.attributes.position.array;
        
        for (let j = 0; j < explosion.userData.velocities.length; j++) {
            positions[j * 3] += explosion.userData.velocities[j].x;
            positions[j * 3 + 1] += explosion.userData.velocities[j].y;
            positions[j * 3 + 2] += explosion.userData.velocities[j].z;
        }
        
        explosion.geometry.attributes.position.needsUpdate = true;
        explosion.material.opacity -= 0.03;
        explosion.userData.lifetime--;
        
        if (explosion.userData.lifetime <= 0) {
            scene.remove(explosion);
            explosions.splice(i, 1);
        }
    }
}

function spawnEnemies() {
    enemySpawnTimer++;
    if (enemySpawnTimer > Math.max(60 - wave * 5, 20)) {
        createEnemy();
        enemySpawnTimer = 0;
        
        // Increase wave every 10 enemies
        if (enemies.length > 0 && enemies.length % 10 === 0) {
            wave++;
            updateUI();
        }
    }
}

function updateCamera() {
    const targetPosition = new THREE.Vector3(
        player.position.x,
        player.position.y + 15,
        player.position.z + 30
    );
    
    camera.position.lerp(targetPosition, 0.1);
    camera.lookAt(player.position);
}

function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('health').textContent = Math.max(0, health);
    document.getElementById('wave').textContent = wave;
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').style.display = 'block';
}

function restartGame() {
    // Clear all enemies, bullets, explosions
    enemies.forEach(e => scene.remove(e));
    bullets.forEach(b => scene.remove(b));
    explosions.forEach(e => scene.remove(e));
    
    enemies = [];
    bullets = [];
    explosions = [];
    
    score = 0;
    health = 100;
    wave = 1;
    enemySpawnTimer = 0;
    gameRunning = true;
    
    player.position.set(0, 5, 0);
    
    document.getElementById('gameOver').style.display = 'none';
    updateUI();
}

function animate() {
    requestAnimationFrame(animate);
    
    if (gameRunning) {
        updatePlayer();
        updateEnemies();
        updateBullets();
        updateExplosions();
        spawnEnemies();
        updateCamera();
    }
    
    renderer.render(scene, camera);
}

// Start game
window.restartGame = restartGame;
init();