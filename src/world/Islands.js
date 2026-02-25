import * as THREE from 'three';

export const islands = [];
export const interactables = [];

// Helper to create a basic island base
function createBase(color, x, z) {
    const geometry = new THREE.CylinderGeometry(5, 3, 2, 7); // Low poly cylinder
    const material = new THREE.MeshStandardMaterial({
        color: color,
        flatShading: true,
        roughness: 0.8
    });
    const island = new THREE.Mesh(geometry, material);
    island.position.set(x, 0, z);
    island.castShadow = true;
    island.receiveShadow = true;
    return island;
}

export function setupIslands(scene) {
    // 1. Skills Island (Green/Runes) - Closest
    const skillsIsland = createBase(0x2E8B57, 0, -20);
    skillsIsland.userData = { id: 'skills', name: 'Skills Island' };

    // Add some "runes" - floating glowing cubes
    const runeGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const runeMat = new THREE.MeshBasicMaterial({ color: 0x00FF00 });
    for (let i = 0; i < 5; i++) {
        const rune = new THREE.Mesh(runeGeo, runeMat);
        rune.position.set(
            (Math.random() - 0.5) * 4,
            2 + Math.random(),
            (Math.random() - 0.5) * 4
        );
        skillsIsland.add(rune);
    }
    scene.add(skillsIsland);
    islands.push(skillsIsland);
    interactables.push(skillsIsland);

    // 2. Treasure Island (Gold/Chest) - Middle
    const treasureIsland = createBase(0xD2691E, 15, -60);
    treasureIsland.userData = { id: 'treasure', name: 'Treasure Island' };

    // Add a "Chest" - a gold box
    const chestGeo = new THREE.BoxGeometry(2, 1.5, 1.5);
    const chestMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.8, roughness: 0.2 });
    const chest = new THREE.Mesh(chestGeo, chestMat);
    chest.position.y = 1.5;
    treasureIsland.add(chest);

    scene.add(treasureIsland);
    islands.push(treasureIsland);
    interactables.push(treasureIsland);

    // 3. Crew Island (Red/Silhouettes) - Furthest
    const crewIsland = createBase(0x8B0000, -15, -100);
    crewIsland.userData = { id: 'crew', name: 'Crew Island' };

    // Add "Crew" - cylinders
    const crewGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.5, 8);
    const crewMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

    const positions = [[-1, 0], [1, 0], [0, 1]];
    positions.forEach(pos => {
        const member = new THREE.Mesh(crewGeo, crewMat);
        member.position.set(pos[0], 1.5, pos[1]);
        crewIsland.add(member);
    });

    scene.add(crewIsland);
    islands.push(crewIsland);
    interactables.push(crewIsland);

    // Add some floating rocks/particles
    const particleGeo = new THREE.DodecahedronGeometry(0.5, 0);
    const particleMat = new THREE.MeshStandardMaterial({ color: 0x888888, transparent: true, opacity: 0.6 });

    for (let i = 0; i < 30; i++) {
        const rock = new THREE.Mesh(particleGeo, particleMat);
        rock.position.set(
            (Math.random() - 0.5) * 100,
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 150 - 20
        );
        scene.add(rock);
        // We can animate them too if we track them
    }

    // Atmospheric fog defined in scene.js handles depth
}

export function updateIslands(time) {
    islands.forEach((island, index) => {
        // Floating motion
        // Different offset for each island to look organic
        const offset = index * 2;
        island.position.y = Math.sin(time + offset) * 1.5;
        island.rotation.y = Math.sin(time * 0.5 + offset) * 0.1; // Gentle sway

        // Rotate children (runes, etc)
        island.children.forEach(child => {
            child.rotation.y += 0.02;
            child.rotation.x += 0.01;
        });
    });
}
