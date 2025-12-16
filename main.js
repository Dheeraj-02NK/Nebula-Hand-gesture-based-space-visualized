import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import TWEEN from 'three/addons/libs/tween.module.js';

// Configuration
const PARTICLE_COUNT = 15000;
const PARTICLE_SIZE = 0.05;
const MORPH_SPEED = 0.05;

// State
let state = {
    shape: 'sphere',
    expansion: 1.0, // 1.0 = normal, > 1.0 = exploded
    rotationOffset: { x: 0, y: 0 },
    colorPalette: 0, // 0: Galaxy, 1: Fire, 2: Ice
    handDetected: false
};

// Colors
const PALETTES = [
    [new THREE.Color('#64ffda'), new THREE.Color('#bd93f9'), new THREE.Color('#ff79c6')], // Cyber
    [new THREE.Color('#ff4d4d'), new THREE.Color('#ffaf40'), new THREE.Color('#fff200')], // Fire
    [new THREE.Color('#00d2ff'), new THREE.Color('#3a7bd5'), new THREE.Color('#ffffff')], // Ice
];

const PLANET_COLORS = {
    sun: [new THREE.Color('#ffaa00'), new THREE.Color('#ff8800'), new THREE.Color('#ff4400'), new THREE.Color('#ffd700')],
    mercury: [new THREE.Color('#8c7c6e'), new THREE.Color('#70655d'), new THREE.Color('#9e9389')],
    venus: [new THREE.Color('#e3bb76'), new THREE.Color('#d4a45b'), new THREE.Color('#c68e42')],
    earth: [new THREE.Color('#22aa22'), new THREE.Color('#0f4c81'), new THREE.Color('#4b9cd3'), new THREE.Color('#ffffff')],
    mars: [new THREE.Color('#c1440e'), new THREE.Color('#e77d11'), new THREE.Color('#8a3219')],
    jupiter: [new THREE.Color('#c99039'), new THREE.Color('#ebf3f6'), new THREE.Color('#90614d')],
    saturn: [new THREE.Color('#ead6b8'), new THREE.Color('#d4b486'), new THREE.Color('#c7a57a')],
    uranus: [new THREE.Color('#d1f7ff'), new THREE.Color('#93b8be'), new THREE.Color('#4c93ad')],
    neptune: [new THREE.Color('#4b70dd'), new THREE.Color('#3e54e8'), new THREE.Color('#2234a8')]
};

// Three.js Setup
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050505, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
// Add additive blending for glow effect
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enableZoom = true; // Enabled for better user control
controls.zoomSpeed = 1.0;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.0;

// Particles
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(PARTICLE_COUNT * 3);
const targets = new Float32Array(PARTICLE_COUNT * 3); // Target positions
const colors = new Float32Array(PARTICLE_COUNT * 3);
const sizes = new Float32Array(PARTICLE_COUNT);

// Initialize random positions
for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 10;
    targets[i] = positions[i];
    colors[i] = 1.0;
}
for (let i = 0; i < PARTICLE_COUNT; i++) {
    sizes[i] = Math.random();
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

// Shader Material for better control
const material = new THREE.ShaderMaterial({
    uniforms: {
        time: { value: 0 },
        pointTexture: { value: new THREE.TextureLoader().load('https://threejs.org/examples/textures/sprites/spark1.png') }
    },
    vertexShader: `
        attribute float size;
        varying vec3 vColor;
        void main() {
            vColor = color;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
        }
    `,
    fragmentShader: `
        uniform sampler2D pointTexture;
        varying vec3 vColor;
        void main() {
            gl_FragColor = vec4(vColor, 1.0);
            gl_FragColor = gl_FragColor * texture2D(pointTexture, gl_PointCoord);
            if (gl_FragColor.a < 0.5) discard;
        }
    `,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    transparent: true,
    vertexColors: true
});

const particleSystem = new THREE.Points(geometry, material);
scene.add(particleSystem);

// Helper to create a sphere of particles
function createSphere(offset, count, center, radius) {
    for (let i = 0; i < count; i++) {
        const idx = offset + i;
        if (idx >= PARTICLE_COUNT) break;

        const phi = Math.acos(-1 + (2 * i) / count);
        const theta = Math.sqrt(count * Math.PI) * phi;

        targets[idx * 3] = center.x + radius * Math.cos(theta) * Math.sin(phi);
        targets[idx * 3 + 1] = center.y + radius * Math.sin(theta) * Math.sin(phi);
        targets[idx * 3 + 2] = center.z + radius * Math.cos(phi);
    }
}

// Shape Generators
const shapes = {
    sphere: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 2.5),

    // Planets (Individual Views)
    sun: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 3.0),
    mercury: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 2.0),
    venus: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 2.4),
    earth: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 2.5),
    mars: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 2.2),
    jupiter: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 4.0),
    uranus: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 3.0),
    neptune: () => createSphere(0, PARTICLE_COUNT, { x: 0, y: 0, z: 0 }, 3.0),

    saturn: () => {
        const ringCount = Math.floor(PARTICLE_COUNT * 0.4);
        const sphereCount = PARTICLE_COUNT - ringCount;
        createSphere(0, sphereCount, { x: 0, y: 0, z: 0 }, 2.5); // Saturn Body

        // Ring
        const ringRInner = 3.0;
        const ringROuter = 6.0;
        for (let i = sphereCount; i < PARTICLE_COUNT; i++) {
            const theta = Math.random() * Math.PI * 2;
            const rad = ringRInner + Math.random() * (ringROuter - ringRInner);

            targets[i * 3] = rad * Math.cos(theta);
            targets[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
            targets[i * 3 + 2] = rad * Math.sin(theta);

            // Tilt the ring
            const x = targets[i * 3];
            const y = targets[i * 3 + 1];
            const z = targets[i * 3 + 2];
            const angle = Math.PI / 6;
            targets[i * 3 + 1] = y * Math.cos(angle) - z * Math.sin(angle);
            targets[i * 3 + 2] = y * Math.sin(angle) + z * Math.cos(angle);
        }
    },

    solar_system: () => {
        let offset = 0;

        // Revised Layout: Better spacing and sizes
        const bodies = [
            // The Sun (Center, large)
            { id: 'sun', count: 3500, x: 0, r: 2.0, color: PLANET_COLORS.sun },

            // Inner Planets (Closer together)
            { id: 'mercury', count: 300, x: 3.5, r: 0.3, color: PLANET_COLORS.mercury },
            { id: 'venus', count: 500, x: 4.5, r: 0.5, color: PLANET_COLORS.venus },
            { id: 'earth', count: 600, x: 5.8, r: 0.55, color: PLANET_COLORS.earth },
            { id: 'mars', count: 400, x: 7.2, r: 0.4, color: PLANET_COLORS.mars },

            // Outer Planets (More spread out, larger)
            { id: 'jupiter', count: 1800, x: 10.0, r: 1.4, color: PLANET_COLORS.jupiter },
            { id: 'saturn', count: 1500, x: 13.5, r: 1.2, color: PLANET_COLORS.saturn },
            { id: 'uranus', count: 800, x: 16.5, r: 0.8, color: PLANET_COLORS.uranus },
            { id: 'neptune', count: 800, x: 19.0, r: 0.8, color: PLANET_COLORS.neptune }
        ];

        const colorAttr = geometry.attributes.color;

        bodies.forEach(body => {
            // Create Sphere
            createSphere(offset, body.count, { x: body.x, y: 0, z: 0 }, body.r);

            // Apply Colors specifically for this regular section
            const palette = body.color;
            for (let i = 0; i < body.count; i++) {
                const idx = offset + i;
                if (idx >= PARTICLE_COUNT) break;
                const c = palette[Math.floor(Math.random() * palette.length)];
                colorAttr.setXYZ(idx, c.r, c.g, c.b);
            }
            offset += body.count;
        });

        // Scatter remaining particles into generic starfield
        const leftovers = PARTICLE_COUNT - offset;
        if (leftovers > 0) {
            for (let i = 0; i < leftovers; i++) {
                const idx = offset + i;
                // Large starfield
                const r = 30.0 + Math.random() * 20.0;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);

                targets[idx * 3] = r * Math.sin(phi) * Math.cos(theta);
                targets[idx * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
                targets[idx * 3 + 2] = r * Math.cos(phi);

                colorAttr.setXYZ(idx, 1.0, 1.0, 1.0); // White stars
            }
        }
        colorAttr.needsUpdate = true;
    },

    heart: () => {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const t = Math.random() * Math.PI * 2;
            const u = Math.random() * Math.PI;
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
            const scale = 0.15;
            const z = (Math.random() - 0.5) * 5;
            targets[i * 3] = x * scale + (Math.random() - 0.5) * 0.5;
            targets[i * 3 + 1] = y * scale + (Math.random() - 0.5) * 0.5;
            targets[i * 3 + 2] = z * (1 - Math.abs(y) / 20);
        }
    },
    flower: () => {
        const k = 4; // Petals
        const scale = 3;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const theta = Math.random() * Math.PI * 2;
            const r = Math.sin(k * theta) * scale;
            const z = (Math.random() - 0.5) * 1.5;
            targets[i * 3] = r * Math.cos(theta);
            targets[i * 3 + 1] = r * Math.sin(theta);
            targets[i * 3 + 2] = z * Math.sqrt(Math.abs(r));
        }
    },
    spiral: () => {
        const a = 0.1;
        const b = 0.5;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const t = i * 0.05;
            const r = a * Math.exp(b * (i / PARTICLE_COUNT) * 10);
            const theta = t;
            targets[i * 3] = t * 0.1 * Math.cos(theta);
            targets[i * 3 + 1] = (i / PARTICLE_COUNT) * 6 - 3;
            targets[i * 3 + 2] = t * 0.1 * Math.sin(theta);
        }
    }
};

// Initial Shape
shapes.sphere();
setColors(0);

// Hand Tracking Logic
const videoElement = document.getElementById('input_video');
const statusDot = document.querySelector('.status-indicator .dot');
const statusText = document.querySelector('.status-indicator span');
const loadingScreen = document.getElementById('loader');

function onResults(results) {
    if (!loadingScreen.classList.contains('hidden')) {
        loadingScreen.classList.add('hidden');
    }

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        state.handDetected = true;
        statusDot.parentElement.classList.add('active');
        statusText.innerText = "Hand Connected";
        controls.autoRotate = false; // Disable auto rotate if hand is present

        const landmarks = results.multiHandLandmarks[0];

        // 1. Position -> Rotation
        // Use Palm center (Mean of 0, 5, 17)
        const palmX = (landmarks[0].x + landmarks[5].x + landmarks[17].x) / 3;
        const palmY = (landmarks[0].y + landmarks[5].y + landmarks[17].y) / 3;

        // Map 0..1 to -PI..PI
        // Invert X axis (1 - palmX) so movement mirrors intuition (Move Hand Right -> Rotate Right)
        const targetRotX = (palmY - 0.5) * 2; // Up/Down
        const targetRotY = ((1 - palmX) - 0.5) * 2; // Left/Right Inverted

        // Smoothly interpolate rotation
        scene.rotation.x += (targetRotX - scene.rotation.x) * 0.05;
        scene.rotation.y += (targetRotY - scene.rotation.y) * 0.05;

        // 2. Pinch -> Expansion
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const dist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);

        // Normalize dist (approx 0 to 0.5)
        // If dist < 0.05 -> Collapsed, dist > 0.3 -> Expanded
        let expansionTarget = 1.0;
        if (dist > 0.1) {
            expansionTarget = 1.0 + (dist - 0.1) * 8; // Scale up
        }
        state.expansion += (expansionTarget - state.expansion) * 0.1;

        // 3. Fist Detection (Color Switch?)
        // Simple heuristic: Finger tips below PIP joints?
        // Or simpler: Hand state?
        // Let's rely on UI buttons for robust shape switching, but keep 'expansion' as the main "cool" demo.

    } else {
        state.handDetected = false;
        statusDot.parentElement.classList.remove('active');
        statusText.innerText = "Camera Detecting...";
        controls.autoRotate = true;

        // Reset expansion
        state.expansion += (1.0 - state.expansion) * 0.05;
    }
}

// MediaPipe Setup
const hands = new window.Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});
hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});
hands.onResults(onResults);

const cameraUtils = new window.Camera(videoElement, {
    onFrame: async () => {
        await hands.send({ image: videoElement });
    },
    width: 640,
    height: 480
});
cameraUtils.start();

function setShape(shapeName) {
    if (shapes[shapeName]) {
        state.shape = shapeName;
        shapes[shapeName]();

        // Adjust Camera for specific shapes
        // Adjust Camera for specific shapes
        let targetPos = { x: 0, y: 0, z: 5 }; // Default

        if (shapeName === 'solar_system') {
            targetPos = { x: 0, y: 20, z: 25 };
        } else if (['jupiter', 'saturn', 'uranus', 'neptune'].includes(shapeName)) {
            targetPos = { x: 0, y: 0, z: 10 }; // Further back for giants
        } else if (shapeName === 'sun') {
            targetPos = { x: 0, y: 0, z: 8 }; // Sun is also big
        }

        new TWEEN.Tween(camera.position)
            .to(targetPos, 1500)
            .easing(TWEEN.Easing.Quadratic.Out)
            .start();
    }
}

function setColors(paletteIndex) {
    state.colorPalette = paletteIndex;
    const palette = PALETTES[paletteIndex];
    const attribute = geometry.attributes.color;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        // Randomly pick color from palette
        const c = palette[Math.floor(Math.random() * palette.length)];
        attribute.setXYZ(i, c.r, c.g, c.b);
    }
    attribute.needsUpdate = true;
}

// UI Interaction
document.querySelectorAll('.shape-selector button').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.shape-selector button').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        const shapeName = e.target.dataset.shape;
        setShape(shapeName);

        // If it's a planet, set its specific color
        if (PLANET_COLORS[shapeName]) {
            // Apply planet color
            // Currently setColors uses full palettes only, we need to adapt
            // Quick hack: Just write direct to buffer for single planets as well
            const palette = PLANET_COLORS[shapeName];
            const attribute = geometry.attributes.color;
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const c = palette[Math.floor(Math.random() * palette.length)];
                attribute.setXYZ(i, c.r, c.g, c.b);
            }
            attribute.needsUpdate = true;
        } else if (shapeName === 'solar_system') {
            // Colors are already handled inside the shape generator for solar_system
        } else {
            // Revert to cycling standard palettes for abstract shapes
            setColors((state.colorPalette + 1) % PALETTES.length);
        }
    });
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    TWEEN.update();

    const time = clock.getElapsedTime();
    material.uniforms.time.value = time;
    controls.update();

    // Custom Particle Movement
    const posAttr = geometry.attributes.position;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const iz = i * 3 + 2;

        // Current Pos
        let cx = posAttr.array[ix];
        let cy = posAttr.array[iy];
        let cz = posAttr.array[iz];

        // Target Pos
        let tx = targets[ix] * state.expansion;
        let ty = targets[iy] * state.expansion;
        let tz = targets[iz] * state.expansion;

        // Add some noise/wobble
        tx += Math.sin(time + i) * 0.02;
        ty += Math.cos(time + i * 0.5) * 0.02;

        // Move towards target
        cx += (tx - cx) * MORPH_SPEED;
        cy += (ty - cy) * MORPH_SPEED;
        cz += (tz - cz) * MORPH_SPEED;

        posAttr.array[ix] = cx;
        posAttr.array[iy] = cy;
        posAttr.array[iz] = cz;
    }

    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
}

// Resize Handling
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
