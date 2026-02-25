import * as THREE from 'three';

export const scene = new THREE.Scene();

// Sky to Ocean fog
// Using a blue-ish fog to simulate distance and atmosphere
scene.fog = new THREE.FogExp2(0x87CEEB, 0.005);
scene.background = new THREE.Color(0x87CEEB);

export const camera = new THREE.PerspectiveCamera(
    60, // Field of View
    window.innerWidth / window.innerHeight,
    0.1,
    1000 // Far clipping plane
);

export const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#bg'),
    antialias: true,
    alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); // Soft white light
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffd700, 1.0); // Sun light
directionalLight.position.set(50, 100, 50);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
scene.add(directionalLight);

// Visual Sun
const sunGeo = new THREE.SphereGeometry(10, 32, 32);
const sunMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
const sun = new THREE.Mesh(sunGeo, sunMat);
sun.position.copy(directionalLight.position);
scene.add(sun);


export function handleResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

window.addEventListener('resize', handleResize);
