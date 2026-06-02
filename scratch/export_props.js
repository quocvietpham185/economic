import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import * as fs from 'fs';
import * as path from 'path';

// Polyfill FileReader for Node.js (needed by GLTFExporter)
global.FileReader = class FileReader {
  constructor() {
    this.onload = null;
    this.onloadend = null;
    this.onerror = null;
    this.result = null;
  }
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buf => {
      this.result = buf;
      if (this.onload) this.onload({ target: this });
      if (this.onloadend) this.onloadend({ target: this });
    }).catch(err => {
      if (this.onerror) this.onerror(err);
      if (this.onloadend) this.onloadend({ target: this });
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then(buf => {
      const base64 = Buffer.from(buf).toString('base64');
      this.result = `data:${blob.type};base64,${base64}`;
      if (this.onload) this.onload({ target: this });
      if (this.onloadend) this.onloadend({ target: this });
    }).catch(err => {
      if (this.onerror) this.onerror(err);
      if (this.onloadend) this.onloadend({ target: this });
    });
  }
};

const exporter = new GLTFExporter();

function makeBox(w, h, d, color, metalness = 0, roughness = 0.5) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, metalness, roughness })
  );
  mesh.position.y = h / 2;
  return mesh;
}

// -------------------------------------------------------------
// EXPORT TRADING DESK
// -------------------------------------------------------------
function exportTradingDesk() {
  const group = new THREE.Group();
  group.name = 'trading_desk';

  // Desk Main Tabletop (modern sleek dark slate blue)
  const tabletop = makeBox(2.7, 0.08, 1.05, 0x1d2d44, 0.1, 0.4);
  tabletop.position.y = 0.7; // raised off the ground
  group.add(tabletop);

  // Desk Legs (metallic steel frame structure)
  const leg1 = makeBox(0.08, 0.7, 0.95, 0x415a77, 0.8, 0.2);
  leg1.position.set(-1.25, 0, 0);
  
  const leg2 = makeBox(0.08, 0.7, 0.95, 0x415a77, 0.8, 0.2);
  leg2.position.set(1.25, 0, 0);

  // Support beam connecting the legs
  const beam = makeBox(2.4, 0.08, 0.08, 0x415a77, 0.8, 0.2);
  beam.position.set(0, 0.5, -0.3);

  group.add(leg1, leg2, beam);

  // Keyboard (sleek mechanical keyboard look)
  const keyboardBase = makeBox(0.9, 0.03, 0.26, 0x0d1b2a, 0.2, 0.5);
  keyboardBase.position.set(0, 0.74, 0.22);
  
  // Keyboard keys detail (represented by smaller box with dark grey)
  const keys = makeBox(0.86, 0.015, 0.22, 0x3e5c76, 0, 0.6);
  keys.position.set(0, 0.755, 0.22);

  group.add(keyboardBase, keys);

  // Mouse & Mousepad
  const mousepad = makeBox(0.28, 0.005, 0.24, 0xda251d, 0, 0.8); // red accent mousepad
  mousepad.position.set(0.68, 0.742, 0.22);

  const mouse = makeBox(0.08, 0.025, 0.14, 0x0d1b2a, 0.3, 0.3);
  mouse.position.set(0.68, 0.745, 0.22);
  mouse.rotation.y = -0.1;

  group.add(mousepad, mouse);

  // Desk drawer unit on the left side
  const drawerUnit = makeBox(0.45, 0.62, 0.85, 0x0d1b2a, 0.1, 0.5);
  drawerUnit.position.set(-0.85, 0, -0.05);

  const handle1 = makeBox(0.24, 0.03, 0.03, 0xffd700, 0.8, 0.1); // gold drawer handle
  handle1.position.set(-0.85, 0.45, 0.38);

  const handle2 = makeBox(0.24, 0.03, 0.03, 0xffd700, 0.8, 0.1); // gold drawer handle
  handle2.position.set(-0.85, 0.2, 0.38);

  group.add(drawerUnit, handle1, handle2);

  // Save GLB
  exporter.parse(
    group,
    (gltf) => {
      const outputPath = path.resolve('public/assets/models/trading_desk.glb');
      fs.writeFileSync(outputPath, Buffer.from(gltf));
      console.log(`Successfully exported trading_desk.glb to ${outputPath}`);
    },
    (err) => console.error('Error exporting trading_desk:', err),
    { binary: true }
  );
}

// -------------------------------------------------------------
// EXPORT MONITOR
// -------------------------------------------------------------
function exportMonitor() {
  const group = new THREE.Group();
  group.name = 'monitor';

  // Monitor Stand Base
  const base = makeBox(0.38, 0.03, 0.28, 0x1e293b, 0.4, 0.3);
  base.position.y = 0;
  
  // Stand Neck
  const stand = makeBox(0.08, 0.42, 0.08, 0x334155, 0.5, 0.2);
  stand.position.set(0, 0.03, -0.04);
  stand.rotation.x = 0.05; // slightly tilted back

  group.add(base, stand);

  // Monitor Bezel/Frame (curved wide screen)
  const bezel = makeBox(1.15, 0.68, 0.06, 0x0f172a, 0.2, 0.4);
  bezel.position.set(0, 0.55, 0);
  bezel.rotation.x = -0.02; // tilted screen
  group.add(bezel);

  // Back casing detailing
  const backCasing = makeBox(0.68, 0.48, 0.06, 0x1e293b, 0.3, 0.5);
  backCasing.position.set(0, 0.55, -0.05);
  group.add(backCasing);

  // Screen Emissive Display (represents financial charts)
  const screenGeo = new THREE.BoxGeometry(1.09, 0.62, 0.015);
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    emissive: 0x0d9488, // teal/cyan glow
    emissiveIntensity: 0.6,
    roughness: 0.1,
    metalness: 0.1
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0.55, 0.025);
  screenMesh.rotation.x = -0.02;
  screenMesh.name = 'screen_display';
  group.add(screenMesh);

  // Candlestick stock chart bars on screen (emissive indicators)
  const barGroup = new THREE.Group();
  barGroup.rotation.x = -0.02;
  barGroup.position.set(0, 0.55, 0.035);

  const colors = [0x22c55e, 0x22c55e, 0xef4444, 0x22c55e, 0xef4444, 0x22c55e, 0x22c55e];
  const heights = [0.12, 0.22, 0.15, 0.28, 0.18, 0.32, 0.42];

  for (let i = 0; i < colors.length; i++) {
    const xPos = -0.42 + i * 0.14;
    const height = heights[i];
    const color = colors[i];

    // Candle body
    const candle = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, height, 0.005),
      new THREE.MeshBasicMaterial({ color })
    );
    candle.position.set(xPos, -0.1 + height / 2, 0);
    barGroup.add(candle);

    // Candle wick (line representation as tiny thin box)
    const wick = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, height + 0.1, 0.003),
      new THREE.MeshBasicMaterial({ color })
    );
    wick.position.set(xPos, -0.1 + height / 2, -0.001);
    barGroup.add(wick);
  }

  // Average line chart (yellow neon)
  const linePoints = [
    new THREE.Vector3(-0.48, -0.1, 0.005),
    new THREE.Vector3(-0.35, 0.08, 0.005),
    new THREE.Vector3(-0.21, -0.02, 0.005),
    new THREE.Vector3(-0.07, 0.15, 0.005),
    new THREE.Vector3(0.07, 0.04, 0.005),
    new THREE.Vector3(0.21, 0.22, 0.005),
    new THREE.Vector3(0.35, 0.38, 0.005),
    new THREE.Vector3(0.48, 0.32, 0.005),
  ];

  // We can build the lines using tiny cylinders or boxes to connect them
  for (let j = 0; j < linePoints.length - 1; j++) {
    const p1 = linePoints[j];
    const p2 = linePoints[j + 1];
    const distance = p1.distanceTo(p2);
    
    const segment = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, distance, 6),
      new THREE.MeshBasicMaterial({ color: 0xeab308 }) // yellow neon
    );

    // Position and rotate cylinder to match the line segment
    const position = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    segment.position.copy(position);

    const direction = new THREE.Vector3().subVectors(p2, p1).normalize();
    const alignAxis = new THREE.Vector3(0, 1, 0); // cylinder aligns on Y axis
    const rotationQuaternion = new THREE.Quaternion().setFromUnitVectors(alignAxis, direction);
    segment.setRotationFromQuaternion(rotationQuaternion);
    barGroup.add(segment);
  }

  group.add(barGroup);

  // Save GLB
  exporter.parse(
    group,
    (gltf) => {
      const outputPath = path.resolve('public/assets/models/monitor.glb');
      fs.writeFileSync(outputPath, Buffer.from(gltf));
      console.log(`Successfully exported monitor.glb to ${outputPath}`);
    },
    (err) => console.error('Error exporting monitor:', err),
    { binary: true }
  );
}

exportTradingDesk();
exportMonitor();
