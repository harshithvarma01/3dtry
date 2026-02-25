import * as THREE from 'three';

let points;
const count = 1000;

export function setupParticles(scene) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count); // Individual speeds for parallax

    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 200; // x
        positions[i * 3 + 1] = (Math.random() - 0.5) * 100 + 20; // y (above water)
        positions[i * 3 + 2] = (Math.random() - 0.5) * 300 - 50; // z
        speeds[i] = 0.02 + Math.random() * 0.05;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Create a soft texture for particles (optional, but circle is better than square)
    // For now use a simple point
    const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true
    });

    points = new THREE.Points(geometry, material);
    scene.add(points);
}

export function updateParticles(time, cameraZ) {
    if (!points) return;

    const positions = points.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
        // Floating movement
        const floating = Math.sin(time + positions[i * 3]) * 0.05;
        positions[i * 3 + 1] += floating;

        // Wrap Z
        let z = positions[i * 3 + 2];
        const dist = z - cameraZ;

        if (dist > 100) {
            positions[i * 3 + 2] -= 200;
        } else if (dist < -100) {
            positions[i * 3 + 2] += 200;
        }
    }

    points.geometry.attributes.position.needsUpdate = true;
}
