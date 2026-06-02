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

// Set up a basic scene/group
const group = new THREE.Group();
group.name = 'mentor';

// 1. Professor Coat (cream/white)
const coat = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.34, 0.8, 8, 20),
  new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.65 })
);
coat.position.y = 0.92;
coat.name = 'coat';

// 2. Dark Navy Shirt
const shirt = new THREE.Mesh(
  new THREE.BoxGeometry(0.44, 0.58, 0.16),
  new THREE.MeshStandardMaterial({ color: 0x171923, roughness: 0.55 })
);
shirt.position.set(0, 1.05, 0.23);
shirt.name = 'shirt';

// 3. Red & Gold Accent/Tie details (inspired by Vietnam flag)
const redTie = new THREE.Mesh(
  new THREE.BoxGeometry(0.06, 0.35, 0.02),
  new THREE.MeshStandardMaterial({ color: 0xda251d, roughness: 0.5 }) // Flag Red
);
redTie.position.set(0, 0.9, 0.32);
redTie.name = 'red_tie';

const goldTiePin = new THREE.Mesh(
  new THREE.BoxGeometry(0.04, 0.04, 0.03),
  new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.2 }) // Gold
);
goldTiePin.position.set(0, 0.95, 0.33);
goldTiePin.name = 'gold_tie_pin';

// 4. Head
const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.24, 24, 16),
  new THREE.MeshStandardMaterial({ color: 0xffc88f, roughness: 0.5 })
);
head.position.y = 1.63;
head.name = 'head';

// 5. Hair (Short neat black hair with gray near temples)
const hairGroup = new THREE.Group();
hairGroup.name = 'hair_group';

const hairBase = new THREE.Mesh(
  new THREE.SphereGeometry(0.25, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0x1b1a17, roughness: 0.8 })
);
hairBase.position.set(0, 1.63, 0);
hairBase.rotation.x = -0.15; // Tilted back slightly
hairGroup.add(hairBase);

// Temples (gray hair highlights)
const leftTemple = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.8 })
);
leftTemple.position.set(-0.21, 1.68, 0.08);
leftTemple.scale.set(0.6, 1.2, 0.8);
hairGroup.add(leftTemple);

const rightTemple = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.8 })
);
rightTemple.position.set(0.21, 1.68, 0.08);
rightTemple.scale.set(0.6, 1.2, 0.8);
hairGroup.add(rightTemple);

// 6. Thin Gold Rimmed Glasses
const glassesGroup = new THREE.Group();
glassesGroup.name = 'glasses_group';

const leftLens = new THREE.Mesh(
  new THREE.TorusGeometry(0.07, 0.007, 8, 24),
  new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1 })
);
leftLens.position.set(-0.09, 1.65, 0.23);

const rightLens = new THREE.Mesh(
  new THREE.TorusGeometry(0.07, 0.007, 8, 24),
  new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1 })
);
rightLens.position.set(0.09, 1.65, 0.23);

const glassesBridge = new THREE.Mesh(
  new THREE.BoxGeometry(0.06, 0.01, 0.01),
  new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1 })
);
glassesBridge.position.set(0, 1.65, 0.23);

glassesGroup.add(leftLens, rightLens, glassesBridge);

// 7. Small Lapel Pin (rising market chart shape: gold/green)
const lapelPin = new THREE.Mesh(
  new THREE.ConeGeometry(0.02, 0.05, 4),
  new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.8, roughness: 0.2 })
);
lapelPin.position.set(-0.16, 1.15, 0.28);
lapelPin.rotation.z = -0.4;
lapelPin.name = 'lapel_pin';

// 8. Trousers (Dark navy/grey pants)
const leftLeg = new THREE.Mesh(
  new THREE.CylinderGeometry(0.12, 0.1, 0.7, 12),
  new THREE.MeshStandardMaterial({ color: 0x1b263b, roughness: 0.7 })
);
leftLeg.position.set(-0.16, 0.35, 0);
leftLeg.name = 'left_leg';

const rightLeg = new THREE.Mesh(
  new THREE.CylinderGeometry(0.12, 0.1, 0.7, 12),
  new THREE.MeshStandardMaterial({ color: 0x1b263b, roughness: 0.7 })
);
rightLeg.position.set(0.16, 0.35, 0);
rightLeg.name = 'right_leg';

// 9. Clean Leather Shoes
const leftShoe = new THREE.Mesh(
  new THREE.BoxGeometry(0.14, 0.08, 0.24),
  new THREE.MeshStandardMaterial({ color: 0x1a0f00, roughness: 0.3 })
);
leftShoe.position.set(-0.16, 0.04, 0.04);
leftShoe.name = 'left_shoe';

const rightShoe = new THREE.Mesh(
  new THREE.BoxGeometry(0.14, 0.08, 0.24),
  new THREE.MeshStandardMaterial({ color: 0x1a0f00, roughness: 0.3 })
);
rightShoe.position.set(0.16, 0.04, 0.04);
rightShoe.name = 'right_shoe';

// 10. Arms
const leftArm = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.09, 0.5, 8, 12),
  new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.65 })
);
leftArm.position.set(-0.42, 0.95, 0.05);
leftArm.rotation.z = 0.2;
leftArm.name = 'left_arm';

const rightArm = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.09, 0.5, 8, 12),
  new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.65 })
);
rightArm.position.set(0.42, 0.95, 0.05);
rightArm.rotation.z = -0.2;
rightArm.name = 'right_arm';

// 11. Hands
const leftHand = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0xffc88f, roughness: 0.5 })
);
leftHand.position.set(-0.49, 0.68, 0.08);
leftHand.name = 'left_hand';

const rightHand = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0xffc88f, roughness: 0.5 })
);
rightHand.position.set(0.49, 0.68, 0.08);
rightHand.name = 'right_hand';

// 12. Slim Tablet showing green/red stock market charts
const tabletGroup = new THREE.Group();
tabletGroup.name = 'tablet_group';

const tabletBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.42, 0.28, 0.025),
  new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.4 })
);
tabletBody.name = 'tablet_body';

// Emissive screen representing candlestick chart
const screen = new THREE.Mesh(
  new THREE.BoxGeometry(0.39, 0.25, 0.005),
  new THREE.MeshStandardMaterial({
    color: 0x070b12,
    emissive: 0x10b981, // green glow
    emissiveIntensity: 0.4,
    roughness: 0.1
  })
);
screen.position.z = 0.013;
screen.name = 'tablet_screen';

// Representing green/red candlesticks as tiny boxes on the tablet screen
const candle1 = new THREE.Mesh(
  new THREE.BoxGeometry(0.02, 0.14, 0.005),
  new THREE.MeshBasicMaterial({ color: 0x22c55e }) // Green candle
);
candle1.position.set(-0.12, 0.02, 0.017);

const candle2 = new THREE.Mesh(
  new THREE.BoxGeometry(0.02, 0.08, 0.005),
  new THREE.MeshBasicMaterial({ color: 0xef4444 }) // Red candle
);
candle2.position.set(-0.06, -0.01, 0.017);

const candle3 = new THREE.Mesh(
  new THREE.BoxGeometry(0.02, 0.18, 0.005),
  new THREE.MeshBasicMaterial({ color: 0x22c55e }) // Green candle
);
candle3.position.set(0.02, 0.04, 0.017);

const candle4 = new THREE.Mesh(
  new THREE.BoxGeometry(0.02, 0.06, 0.005),
  new THREE.MeshBasicMaterial({ color: 0x22c55e }) // Green candle
);
candle4.position.set(0.08, 0.08, 0.017);

tabletGroup.add(tabletBody, screen, candle1, candle2, candle3, candle4);

// Position tablet in hand
tabletGroup.position.set(0.28, 0.88, 0.35);
tabletGroup.rotation.set(-0.4, -0.3, 0.2);

// Add everything to main group
group.add(
  coat,
  shirt,
  redTie,
  goldTiePin,
  head,
  hairGroup,
  glassesGroup,
  lapelPin,
  leftLeg,
  rightLeg,
  leftShoe,
  rightShoe,
  leftArm,
  rightArm,
  leftHand,
  rightHand,
  tabletGroup
);

console.log('Constructed character 3D object hierarchy.');

// Export using GLTFExporter
const exporter = new GLTFExporter();
exporter.parse(
  group,
  (gltf) => {
    const outputPath = path.resolve('public/assets/models/mentor.glb');
    const buffer = Buffer.from(gltf);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, buffer);
    console.log(`Successfully exported mentor.glb to ${outputPath}`);
    process.exit(0);
  },
  (error) => {
    console.error('Error exporting GLTF:', error);
    process.exit(1);
  },
  { binary: true }
);
