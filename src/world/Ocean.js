import * as THREE from 'three';

// Updated Shader with Gerstner Waves
const vertexShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vViewPosition;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  // Gerstner Wave
  // Q: Steepness (0-1), A: Amplitude, D: Direction (vec2), L: Wavelength
  vec3 gerstnerWave(vec4 wave, vec3 p) {
      float steepness = wave.x;
      float amplitude = wave.y;
      float k = 2.0 * 3.14159 / wave.z; // wave.z is wavelength
      float c = sqrt(9.8 / k);
      vec2 d = normalize(wave.ba);
      
      float f = k * (dot(d, p.xz) - c * uTime * 0.5); // Slow down time a bit
      float a = steepness / k;
      
      // Gerstner Position Offset
      return vec3(
          d.x * (a * cos(f)),
          a * sin(f),
          d.y * (a * cos(f))
      );
  }

// Wave logic inside vertex shader proper
void main() {
    vUv = uv;
    vec3 gridPoint = position;
    vec3 finalPos = gridPoint;

    // Manual sum of sines for Genshin-ish look
    float time = uTime * 1.5;
    
    // Wave 1: Large rolling swell
    float w1 = sin(gridPoint.x * 0.02 + time) * 2.0;
    
    // Wave 2: Choppy cross-wave
    float w2 = sin(gridPoint.y * 0.05 + time * 0.8) * 1.0; 
    // Note: PlaneGeometry is XY, so we use y. In world space, it will be Z after rotation.
    
    // Wave 3: Detail noise (Simulated)
    float w3 = sin(gridPoint.x * 0.1 + gridPoint.y * 0.1 + time * 2.0) * 0.5;
    
    float elevation = w1 + w2 + w3;
    finalPos.z += elevation; // Move 'Up' relative to plane
    
    vElevation = elevation;
    
    // Normal Calc (Finite Difference)
    float eps = 0.1;
    // Px
    float w1x = sin((gridPoint.x + eps) * 0.02 + time) * 2.0;
    float w2x = sin(gridPoint.y * 0.05 + time * 0.8) * 1.0;
    float w3x = sin((gridPoint.x + eps) * 0.1 + gridPoint.y * 0.1 + time * 2.0) * 0.5;
    float hx = w1x + w2x + w3x;
    
    // Py
    float w1y = sin(gridPoint.x * 0.02 + time) * 2.0;
    float w2y = sin((gridPoint.y + eps) * 0.05 + time * 0.8) * 1.0;
    float w3y = sin(gridPoint.x * 0.1 + (gridPoint.y + eps) * 0.1 + time * 2.0) * 0.5;
    float hy = w1y + w2y + w3y;
    
    vec3 v1 = vec3(eps, 0.0, hx - elevation); // x-tangent (z is up)
    vec3 v2 = vec3(0.0, eps, hy - elevation); // y-tangent
    
    // Cross product gives normal in Object Space
    vec3 objNormal = normalize(cross(v1, v2));
    
    // Transform normal to View Space
    vNormal = normalMatrix * objNormal;

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    vViewPosition = -mvPosition.xyz;
    
    // World pos for foam calculation in frag
    vWorldPosition = (modelMatrix * vec4(finalPos, 1.0)).xyz;
    
    gl_Position = projectionMatrix * mvPosition;
}
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uColorDeep;
  uniform vec3 uColorSurface;
  uniform vec3 uColorFoam;
  uniform vec3 uSunPosition;
  
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vViewPosition;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  // Noise function for foam
  float random (in vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
  }

  float noise (in vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);

      // Four corners in 2D of a tile
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));

      vec2 u = f*f*(3.0-2.0*f);

      return mix(a, b, u.x) +
              (c - a)* u.y * (1.0 - u.x) +
              (d - b) * u.x * u.y;
  }

  void main() {
    // Colors - Genshin Palette
    // Deep: #004d7a (already set roughly)
    // Surface: #00aaff
    // Foam: White
    
    vec3 viewDir = normalize(vViewPosition);
    vec3 normal = normalize(vNormal);
    vec3 lightDir = normalize(uSunPosition);
    vec3 halfDir = normalize(lightDir + viewDir); // Blinn-Phong

    // 1. Fresnal
    // Water implies reflection at grazing angles
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, normal)), 3.0);
    
    // 2. Base Color Mixing
    float mixStrength = (vElevation + 1.0) * 0.4;
    mixStrength = clamp(mixStrength, 0.0, 1.0);
    vec3 albedo = mix(uColorDeep, uColorSurface, mixStrength);
    
    // Add sky reflection via Fresnel
    albedo = mix(albedo, vec3(0.6, 0.9, 1.0), fresnel * 0.5);

    // 3. Specular (Sun)
    float NdotH = max(0.0, dot(normal, halfDir));
    float specular = pow(NdotH, 100.0);
    
    // 4. Foam Logic
    // Use noise to break up the foam lines
    float n = noise(vWorldPosition.xz * 0.2 + uTime * 0.1); // Moving noise
    
    // Mask foam to peaks
    float foamMask = smoothstep(1.5, 2.5, vElevation + n * 0.5); 
    
    // Shoreline foam? We don't have shorelines.
    // But we can add "white caps"
    
    vec3 finalColor = mix(albedo, uColorFoam, foamMask);
    
    // Add specular on water only, less on foam
    finalColor += specular * vec3(1.0, 0.9, 0.6) * (1.0 - foamMask);

    gl_FragColor = vec4(finalColor, 0.95);
  }
`;

let oceanMesh;

export function createOcean(scene) {
    const geometry = new THREE.PlaneGeometry(2000, 2000, 256, 256);

    const material = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: {
            uTime: { value: 0 },
            uColorDeep: { value: new THREE.Color(0x005577) }, // Deeper Teal
            uColorSurface: { value: new THREE.Color(0x00aaff) }, // Bright Cyan
            uColorFoam: { value: new THREE.Color(0xffffff) },
            uSunPosition: { value: new THREE.Vector3(50, 100, 50) }
        },
        side: THREE.DoubleSide,
        transparent: true
    });

    oceanMesh = new THREE.Mesh(geometry, material);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.y = -5;
    scene.add(oceanMesh);

    return oceanMesh;
}

export function updateOcean(time) {
    if (oceanMesh) {
        oceanMesh.material.uniforms.uTime.value = time;
    }
}
