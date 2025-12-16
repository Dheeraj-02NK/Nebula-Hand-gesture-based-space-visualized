# Nebula - Interactive 3D Particle System

A real-time, gesture-controlled 3D particle system built with **Three.js** and **MediaPipe Hands**.

## Features
- **Gesture Control**: Use your webcam to control particles.
  - **Pinch**: Expand/Scatter particles.
  - **Hand Position**: Rotate the view.
- **Shape Morphing**: Switch between Sphere, Heart, Flower, Saturn, and Spiral shapes.
- **Dynamic Colors**: Beautiful gradients (Galaxy, Fire, Ice).
- **Responsive Design**: Full-screen immersive experience.

## How to Run
Since this project uses ES Modules and MediaPipe, it requires a local server to run correctly (simply opening `index.html` file won't work due to browser security policies).

### Option 1: Using Python (Recommended)
If you have Python installed:
1. Open a terminal in this directory.
2. Run the following command:
   ```bash
   python3 -m http.server 8000
   ```
3. Open your browser and go to `http://localhost:8000`.

### Option 2: Using Node/NPM (If available)
If you have `lite-server` or `vite` installed globally:
```bash
lite-server
# or
vite
```

## Troubleshooting
- Ensure you allow **Camera Access** when prompted.
- If the loader gets stuck, check the browser console (F12) for errors.
- Ensure you have an active internet connection to load the libraries from CDN.
