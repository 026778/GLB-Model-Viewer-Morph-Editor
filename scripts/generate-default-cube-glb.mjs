import fs from 'node:fs/promises';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

class NodeFileReader {
  constructor() {
    this.result = null;
    this.error = null;
    this.onloadend = null;
    this.onerror = null;
  }

  async readAsArrayBuffer(blob) {
    try {
      this.result = await blob.arrayBuffer();
      this.onloadend?.();
    } catch (error) {
      this.error = error;
      this.onerror?.(error);
    }
  }

  async readAsDataURL(blob) {
    try {
      const buffer = Buffer.from(await blob.arrayBuffer());
      this.result = `data:${blob.type || 'application/octet-stream'};base64,${buffer.toString('base64')}`;
      this.onloadend?.();
    } catch (error) {
      this.error = error;
      this.onerror?.(error);
    }
  }
}

globalThis.FileReader = NodeFileReader;

const outputPath = path.resolve('public/models/default-cube.glb');

const geometry = new THREE.BoxGeometry(1, 1, 1);
const positionAttribute = geometry.attributes.position;

const widthMorphPositions = [];
const heightMorphPositions = [];
const depthMorphPositions = [];

for (let i = 0; i < positionAttribute.count; i += 1) {
  const x = positionAttribute.getX(i);
  const y = positionAttribute.getY(i);
  const z = positionAttribute.getZ(i);

  widthMorphPositions.push(x * 2, y, z);
  heightMorphPositions.push(x, y * 2, z);
  depthMorphPositions.push(x, y, z * 2);
}

geometry.morphAttributes.position = [
  new THREE.Float32BufferAttribute(widthMorphPositions, 3),
  new THREE.Float32BufferAttribute(heightMorphPositions, 3),
  new THREE.Float32BufferAttribute(depthMorphPositions, 3),
];

const material = new THREE.MeshStandardMaterial({ color: 0x00ff88 });
const mesh = new THREE.Mesh(geometry, material);
mesh.name = 'DefaultCube';
mesh.morphTargetDictionary = {
  Width: 0,
  Height: 1,
  Depth: 2,
};
mesh.morphTargetInfluences = [0, 0, 0];

const scene = new THREE.Scene();
scene.name = 'DefaultCubeScene';
scene.add(mesh);

const exporter = new GLTFExporter();
const glb = await exporter.parseAsync(scene, {
  binary: true,
  includeCustomExtensions: false,
});

if (!(glb instanceof ArrayBuffer)) {
  throw new Error('Expected GLTFExporter to return a binary GLB ArrayBuffer.');
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, Buffer.from(glb));

console.log(`Wrote ${outputPath}`);
