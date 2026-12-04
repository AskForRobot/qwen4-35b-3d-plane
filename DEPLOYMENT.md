# Deployment Instructions

## Quick Start

### Option 1: Direct File Opening
1. Download or clone the repository
2. Open `index.html` in a modern web browser
3. Start playing immediately!

### Option 2: Local Development Server
```bash
# Using Python 3
npm start
# or
python3 -m http.server 8000

# Then open http://localhost:8000 in your browser
```

### Option 3: GitHub Pages
1. Go to repository Settings → Pages
2. Select `master` branch as source
3. Click Save
4. Access at: `https://askforrobot.github.io/qwen4-35b-3d-plane/`

## Game Controls

| Key | Action |
|-----|--------|
| W | Move forward |
| S | Move backward |
| A | Move left |
| D | Move right |
| SPACE | Boost upward |
| Mouse | Aim |
| Click | Shoot |

## Features

- ✅ 3D graphics with Three.js
- ✅ Smooth player controls
- ✅ Enemy AI with tracking
- ✅ Collision detection
- ✅ Particle explosion effects
- ✅ Wave-based difficulty progression
- ✅ Score and health tracking
- ✅ Responsive design

## Browser Requirements

- Modern browser with WebGL support
- Chrome/Edge (recommended)
- Firefox
- Safari

## Development

No build process required - pure vanilla JavaScript with ES6 modules.

```bash
# Clone repository
git clone https://github.com/AskForRobot/qwen4-35b-3d-plane.git
cd qwen4-35b-3d-plane

# Start local server
python3 -m http.server 8000
```

## Project Structure

```
qwen4-35b-3d-plane/
├── index.html          # Main HTML file
├── game.js             # Game logic and Three.js code
├── package.json        # Project metadata
├── README.md          # Project documentation
└── DEPLOYMENT.md      # This file
```

## License

MIT License - feel free to use and modify!

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
