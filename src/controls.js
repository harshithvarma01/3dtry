import * as THREE from 'three';

let camera;
let ship;
let domElement;
let raycaster;
let mouse = new THREE.Vector2();

// Input State
const keys = {
    forward: false,
    backward: false,
    left: false,
    right: false
};

// Camera State
let cameraOffset = new THREE.Vector3(0, 5, -15); // Behind and above
let currentCameraPosition = new THREE.Vector3();
let cameraLookAt = new THREE.Vector3();

// Orbit controls (Mouse drag look)
let isDragging = false;
let pointerX = 0, pointerY = 0;
let previousPointerX = 0, previousPointerY = 0;
let orbitalAngleX = 0; // Horizontal orbit
let orbitalAngleY = 0.2; // Vertical orbit (Pitch)

export function setupControls(cam, dom, targetShip) {
    camera = cam;
    domElement = dom;
    ship = targetShip;
    raycaster = new THREE.Raycaster();

    // Keyboard Listeners
    window.addEventListener('keydown', (e) => {
        switch (e.code) {
            case 'ArrowUp':
            case 'KeyW': keys.forward = true; break;
            case 'ArrowDown':
            case 'KeyS': keys.backward = true; break;
            case 'ArrowLeft':
            case 'KeyA': keys.left = true; break;
            case 'ArrowRight':
            case 'KeyD': keys.right = true; break;
        }
    });

    window.addEventListener('keyup', (e) => {
        switch (e.code) {
            case 'ArrowUp':
            case 'KeyW': keys.forward = false; break;
            case 'ArrowDown':
            case 'KeyS': keys.backward = false; break;
            case 'ArrowLeft':
            case 'KeyA': keys.left = false; break;
            case 'ArrowRight':
            case 'KeyD': keys.right = false; break;
        }
    });

    // Mouse/Touch for Orbit
    domElement.addEventListener('pointerdown', (e) => {
        isDragging = true;
        previousPointerX = e.clientX;
        previousPointerY = e.clientY;
    });

    window.addEventListener('pointerup', () => {
        isDragging = false;
    });

    window.addEventListener('pointermove', (e) => {
        if (isDragging) {
            const deltaX = e.clientX - previousPointerX;
            const deltaY = e.clientY - previousPointerY;

            orbitalAngleX -= deltaX * 0.005;
            orbitalAngleY += deltaY * 0.005;

            // Clamp vertical look
            orbitalAngleY = Math.max(0.1, Math.min(Math.PI / 2.5, orbitalAngleY));

            previousPointerX = e.clientX;
            previousPointerY = e.clientY;
        }
    });

    // Help Overlay Removed
}

export function updateControls(time) {
    if (!ship || !camera) return;

    // 1. Update Ship Physics (Movement) based on Input
    // We assume the ship object has an update/move method, or we do it here?
    // Ideally, the Ship class handles its own physics, we just pass inputs.
    // But for now let's handle it here if Ship.js doesn't have internal update loop fully hooked up? 
    // Ah, Ship.js has an update() method.

    // 2. Camera Follow Logic
    // Calculate potential camera position based on orbit angles
    // We want the camera to be `distance` away from the ship, rotated by `orbitAngle`

    const distance = 25;
    const shipPos = ship.mesh.position.clone();

    // Camera Offset calc
    // Standard third person: Behind the ship.
    // We combine the ship's rotation with our orbit offset? 
    // Usually, free cam orbit is independent of ship rotation, or loosely coupled.
    // Let's make it independent orbit around the ship.

    const offsetX = distance * Math.sin(orbitalAngleX) * Math.cos(orbitalAngleY);
    const offsetY = distance * Math.sin(orbitalAngleY);
    const offsetZ = distance * Math.cos(orbitalAngleX) * Math.cos(orbitalAngleY);

    const targetCamPos = shipPos.clone().add(new THREE.Vector3(offsetX, offsetY, offsetZ));

    // Smooth Lerp
    camera.position.lerp(targetCamPos, 0.1);
    camera.lookAt(shipPos.add(new THREE.Vector3(0, 5, 0))); // Look slightly above the ship center

    return keys; // Return inputs so Main can pass them to Ship
}
