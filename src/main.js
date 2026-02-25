import * as THREE from 'three';
import { scene, camera, renderer, handleResize } from './scene.js';
import { createOcean, updateOcean } from './world/Ocean.js';
import { setupIslands, updateIslands, islands, interactables } from './world/Islands.js';
import { setupParticles, updateParticles } from './world/Particles.js';
import { setupControls, updateControls } from './controls.js';
import { Ship } from './world/Ship.js';

// DOM Elements
const loadingScreen = document.getElementById('loading-screen');
const introOverlay = document.getElementById('intro');

// State
let isLoaded = false;
let ship;
let inputs = { forward: false, backward: false, left: false, right: false };

// Initial Setup
const ocean = createOcean(scene);
setupIslands(scene);
setupParticles(scene);

// Create Ship
ship = new Ship(scene);

// Handle Island Click
function onIslandClick(islandId) {
  // Logic to show overlay
  // ... (keep existing overlay logic simplicity for now)
  const overlay = document.getElementById(islandId + '-overlay');
  if (overlay) {
    document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
    overlay.classList.remove('hidden');
    overlay.classList.add('active');
  }
}

// Setup Controls
setupControls(camera, renderer.domElement, ship);

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();
  const delta = clock.getDelta();

  // 1. Update Inputs & Controls
  // Controls now handles camera orbit and returns keyboard state
  // actually controls.js export `updateControls` returns keys?
  // Let's check controls.js again.
  // "return keys;" at the end of updateControls.

  // 2. Update Ship
  // We need to pass the keys from the controls to the ship
  // But wait, setupControls adds listeners to `keys` object in controls.js scope.
  // updateControls returns that object.
  const activeKeys = updateControls(time) || {};

  if (ship) {
    ship.update(time, activeKeys);

    // Update ocean relative to ship?
    // For infinite ocean, we move the ocean mesh to match ship position (snapped to grid)
    // ocean.position.x = ship.mesh.position.x;
    // ocean.position.z = ship.mesh.position.z;
    // This requires shader to use world position or offset uTime/uOffset.
    // For now, let's just let the ship sail away. 2000x2000 is big enough for a demo.
  }

  updateOcean(time);
  updateIslands(time);
  updateParticles(time, camera.position.z);

  renderer.render(scene, camera);
}

// Start
animate();

// Init Load
window.addEventListener('load', () => {
  setTimeout(() => {
    isLoaded = true;
    if (loadingScreen) loadingScreen.style.opacity = 0;
    setTimeout(() => {
      if (loadingScreen) loadingScreen.style.display = 'none';
    }, 1000);
  }, 1000);
});
