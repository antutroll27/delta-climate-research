import * as THREE from 'three';

// A single seamless slope field for every city. Each ward owns its GL texture,
// while the CPU copy survives switches and can be uploaded after context loss.
const N = 128;
let pixels: Uint8Array | undefined;

function slopes() {
  const height = new Float32Array(N * N);
  const scratch = new Float32Array(height.length);
  let seed = 87341;
  for (let i = 0; i < height.length; i++) {
    seed = (Math.imul(seed, 48271) + 1) >>> 0;
    height[i] = seed / 4294967296 - 0.5;
  }
  // Wrap the smoothing kernel AND the gradient across both seams. The two
  // passes remove individual texel spikes before taking central differences.
  const at = (x: number, y: number) => (y & (N - 1)) * N + (x & (N - 1));
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      scratch[at(x,y)] = (height[at(x-1,y)] + 2 * height[at(x,y)] + height[at(x+1,y)]) / 4;
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      height[at(x,y)] = (scratch[at(x,y-1)] + 2 * scratch[at(x,y)] + scratch[at(x,y+1)]) / 4;
    }
  }
  const encoded = new Uint8Array(N * N * 2);
  const pack = (v: number) => Math.round(Math.max(0, Math.min(255, 127.5 + 455 * v)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = 2 * at(x,y);
    encoded[i] = pack(height[at(x+1,y)] - height[at(x-1,y)]);
    encoded[i+1] = pack(height[at(x,y+1)] - height[at(x,y-1)]);
  }
  return encoded;
}

export function rippleTexture() {
  const texture = new THREE.DataTexture(pixels ??= slopes(), N, N, THREE.RGFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
