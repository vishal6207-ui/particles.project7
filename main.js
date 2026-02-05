import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.158/build/three.module.js";

/* ---------- SCENE ---------- */
const scene = new THREE.Scene();

/* ---------- CAMERA ---------- */
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 6;

/* ---------- RENDERER ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

/* ---------- PARTICLES ---------- */
const COUNT = 5000;
const positions = new Float32Array(COUNT * 3);
const geometry = new THREE.BufferGeometry();

geometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3)
);

const material = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.05
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

/* ---------- SHAPE FUNCTIONS ---------- */
function heartShape(i) {
  const t = (i / COUNT) * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  return [x * 0.05, y * 0.05, 0];
}

function flowerShape(i) {
  const t = (i / COUNT) * Math.PI * 2;
  const r = Math.sin(5 * t) * 2;
  return [
    Math.cos(t) * r,
    Math.sin(t) * r,
    0
  ];
}

function saturnShape(i) {
  const t = (i / COUNT) * Math.PI * 2;
  const r = 2;
  return [
    Math.cos(t) * r,
    (Math.random() - 0.5) * 0.2,
    Math.sin(t) * r
  ];
}

function fireworksShape(i) {
  return [
    (Math.random() - 0.5) * 5,
    (Math.random() - 0.5) * 5,
    (Math.random() - 0.5) * 5
  ];
}

const shapes = [
  heartShape,
  flowerShape,
  saturnShape,
  fireworksShape
];

let shapeIndex = 0;

/* ---------- APPLY SHAPE ---------- */
function applyShape() {
  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const [x, y, z] = shapes[shapeIndex](i);
    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
  }
  geometry.attributes.position.needsUpdate = true;
}

applyShape();

/* ---------- TOUCH CONTROLS ---------- */
let lastTap = 0;
let lastX = 0;
let lastY = 0;
let rotX = 0;
let rotY = 0;
let scale = 1;

window.addEventListener("touchstart", (e) => {
  const now = Date.now();
  if (now - lastTap < 300) {
    shapeIndex = (shapeIndex + 1) % shapes.length;
    applyShape();
    material.color.setHSL(Math.random(), 1, 0.6);
  }
  lastTap = now;

  lastX = e.touches[0].clientX;
  lastY = e.touches[0].clientY;
});

window.addEventListener("touchmove", (e) => {
  const dx = e.touches[0].clientX - lastX;
  const dy = e.touches[0].clientY - lastY;

  rotY += dx * 0.005;
  rotX += dy * 0.005;

  lastX = e.touches[0].clientX;
  lastY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener("wheel", (e) => {
  scale += e.deltaY * -0.001;
  scale = Math.max(0.5, Math.min(scale, 3));
});

/* ---------- ANIMATION ---------- */
function animate() {
  requestAnimationFrame(animate);

  particles.rotation.x = rotX;
  particles.rotation.y = rotY;
  particles.scale.setScalar(scale);

  renderer.render(scene, camera);
}
animate();

/* ---------- RESIZE ---------- */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});