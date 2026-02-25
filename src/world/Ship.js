import * as THREE from 'three';

export class Ship {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new THREE.Group();
        this.speed = 0;
        this.rotationSpeed = 0;
        this.velocity = new THREE.Vector3();

        this.createShip();

        // Initial position
        this.mesh.position.set(0, 0, 0);
        this.mesh.rotation.y = Math.PI; // Face forward

        scene.add(this.mesh);
    }

    createShip() {
        // 1. Main Hull
        // A stretched sphere/cylinder combo or Lathe
        const hullGeo = new THREE.CylinderGeometry(0, 4, 12, 12, 1, false, 0, Math.PI * 2);
        // Flatten it
        hullGeo.scale(1, 1, 3);
        // Cut top half? No, let's just rotate cylinder

        // Better Hull: Lathe Geometry for a nice curve
        const points = [];
        for (let i = 0; i < 10; i++) {
            points.push(new THREE.Vector2(Math.sin(i * 0.2) * 3 + 1, (i - 5) * 1.5));
        }
        const hullMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8 }); // Wood
        // Simple box hull for robustness/anime style (Sunny Go style)

        const baseHull = new THREE.Mesh(
            new THREE.BoxGeometry(6, 4, 14),
            hullMat
        );
        baseHull.position.y = 2;
        // Taper the front
        // We can't easily taper a box in code without modifying vertices.
        // Let's stick to a group of shapes.

        this.mesh.add(baseHull);

        // Deck
        const deck = new THREE.Mesh(
            new THREE.BoxGeometry(5.5, 0.5, 13),
            new THREE.MeshStandardMaterial({ color: 0xd2b48c }) // Light wood
        );
        deck.position.y = 4.2;
        this.mesh.add(deck);

        // Railings
        const railMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
        const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 13), railMat);
        leftRail.position.set(-2.75, 4.7, 0);
        this.mesh.add(leftRail);

        const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 13), railMat);
        rightRail.position.set(2.75, 4.7, 0);
        this.mesh.add(rightRail);

        // Masts
        const mastGeo = new THREE.CylinderGeometry(0.4, 0.4, 12);
        const mastMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
        const mainMast = new THREE.Mesh(mastGeo, mastMat);
        mainMast.position.set(0, 10, 0);
        this.mesh.add(mainMast);

        // Sails
        const sailGeo = new THREE.BoxGeometry(0.2, 6, 8);
        // Curve the sail (simple scale trick or segment)
        const sailMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.95
        });
        const mainSail = new THREE.Mesh(sailGeo, sailMat);
        mainSail.position.set(0, 10, 1);
        mainSail.rotation.y = Math.PI / 2;
        mainSail.scale.set(1, 1, 0.2); // Curve?
        // Actually, simple box is boring. Let's make it a bent plane.
        this.mesh.add(mainSail);

        // Jolly Roger (Pirate Flag)
        // Small pole on top
        const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3), mastMat);
        flagPole.position.set(0, 17, 0);
        this.mesh.add(flagPole);

        const flagGeo = new THREE.PlaneGeometry(2, 1.5);
        const flagMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
        this.flag = new THREE.Mesh(flagGeo, flagMat);
        this.flag.position.set(0, 18, 1);
        this.flag.rotation.y = Math.PI / 2;
        this.mesh.add(this.flag);

        // Cabin
        const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(4, 3, 4),
            hullMat
        );
        cabin.position.set(0, 5.5, -3.5);
        this.mesh.add(cabin);

        // Windows
        const winGeo = new THREE.CircleGeometry(0.5, 8);
        const winMat = new THREE.MeshBasicMaterial({ color: 0x87CEEB }); // Glass
        const w1 = new THREE.Mesh(winGeo, winMat);
        w1.position.set(2.1, 5.5, -3.5);
        w1.rotation.y = Math.PI / 2;
        this.mesh.add(w1);

        const w2 = w1.clone();
        w2.position.set(-2.1, 5.5, -3.5);
        w2.rotation.y = -Math.PI / 2;
        this.mesh.add(w2);

        // Figurehead (The "Face")
        const headGeo = new THREE.SphereGeometry(1.5, 16, 16);
        const headMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.5, roughness: 0.1 }); // Gold
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.set(0, 4, 6); // Front
        this.mesh.add(head);

        // Character (Tiny Pirate on Deck)
        this.createCharacter();
    }

    createCharacter() {
        const charGroup = new THREE.Group();

        // Body
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.3, 1),
            new THREE.MeshStandardMaterial({ color: 0xff0000 }) // Red coat
        );
        body.position.y = 0.5;

        // Head
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.25),
            new THREE.MeshStandardMaterial({ color: 0xffdbac }) // Skin
        );
        head.position.y = 1.2;

        // Hat
        const hat = new THREE.Mesh(
            new THREE.ConeGeometry(0.4, 0.3, 32),
            new THREE.MeshStandardMaterial({ color: 0x111111 })
        );
        hat.position.y = 1.5;

        charGroup.add(body);
        charGroup.add(head);
        charGroup.add(hat);

        // Standing on deck near the helm
        charGroup.position.set(0, 4.5, 2);
        this.mesh.add(charGroup);
    }

    update(time, inputs) {
        // Physics-lite movement

        // Inputs: { forward: bool, warm: bool, left: bool, right: bool }
        const speedDelta = 0.1;
        const rotDelta = 0.03;

        if (inputs.forward) this.speed += speedDelta;
        if (inputs.backward) this.speed -= speedDelta;

        if (inputs.left) this.mesh.rotation.y += rotDelta;
        if (inputs.right) this.mesh.rotation.y -= rotDelta;

        // Decay
        this.speed *= 0.95;

        // Apply velocity
        const direction = new THREE.Vector3(0, 0, 1);
        direction.applyQuaternion(this.mesh.quaternion);

        this.mesh.position.addScaledVector(direction, this.speed);

        // Buoyancy (Bobbing)
        this.mesh.position.y = Math.sin(time * 2) * 0.5 + Math.cos(time * 1.5 + this.mesh.position.x * 0.1) * 0.5;

        // Roll (Tapping sides)
        this.mesh.rotation.z = Math.sin(time) * 0.05 - (this.speed * 0.05 * (inputs.left || inputs.right ? 1 : 0));
        this.mesh.rotation.x = Math.sin(time * 1.2) * 0.02; // Pitch

        // Flag wave
        this.flag.rotation.y = Math.sin(time * 5) * 0.2 + Math.PI / 2;
    }
}
