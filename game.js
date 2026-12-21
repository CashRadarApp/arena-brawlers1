
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ==========================================
// ARENA BRAWLERS — SHADOW COMBAT ENGINE
// ==========================================

const arena = document.getElementById("arena");
const hpLabel = document.getElementById("hp");
const koLabel = document.getElementById("ko");
const message = document.getElementById("message");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101827);
scene.fog = new THREE.Fog(0x101827, 20, 48);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
arena.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0x9ebcff, 0x171323, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(8, 15, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const purpleLight = new THREE.PointLight(0x8c35ff, 35, 18);
purpleLight.position.set(0, 4, 0);
scene.add(purpleLight);

// MATERIALS
const materials = {
  floor: new THREE.MeshStandardMaterial({ color: 0x263348, roughness: 0.9 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x11151e, roughness: 0.7 }),
  armor: new THREE.MeshStandardMaterial({ color: 0x3e4659, metalness: 0.7, roughness: 0.35 }),
  silver: new THREE.MeshStandardMaterial({ color: 0xaab6ca, metalness: 0.85, roughness: 0.2 }),
  purple: new THREE.MeshStandardMaterial({ color: 0x9c38ff, emissive: 0x5510aa, emissiveIntensity: 1.8 }),
  red: new THREE.MeshStandardMaterial({ color: 0xa93245 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xf3bd51, metalness: 0.5 })
};

// ARENA
const floor = new THREE.Mesh(
  new THREE.CylinderGeometry(17, 17, 0.7, 64),
  materials.floor
);
floor.position.y = -0.4;
floor.receiveShadow = true;
scene.add(floor);

const innerRing = new THREE.Mesh(
  new THREE.TorusGeometry(14.5, 0.12, 8, 80),
  materials.purple
);
innerRing.rotation.x = Math.PI / 2;
innerRing.position.y = 0.02;
scene.add(innerRing);

const outerRing = new THREE.Mesh(
  new THREE.TorusGeometry(16.7, 0.2, 8, 80),
  materials.silver
);
outerRing.rotation.x = Math.PI / 2;
outerRing.position.y = 0.05;
scene.add(outerRing);

const grid = new THREE.GridHelper(28, 28, 0x56647b, 0x354157);
grid.position.y = 0.01;
scene.add(grid);

const obstacles = [];

function addObstacle(x, z, radius, height, color) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.85, radius, height, 8),
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 })
  );
  mesh.position.set(x, height / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  obstacles.push({ x, z, radius: radius + 0.45 });
}

addObstacle(-7, -5, 1.1, 2.5, 0x465269);
addObstacle(7, -5, 1.1, 2.5, 0x465269);
addObstacle(-7, 6, 1.2, 2.8, 0x303b50);
addObstacle(7, 6, 1.2, 2.8, 0x303b50);
addObstacle(0, -9, 1, 2, 0x3d4760);
addObstacle(0, 9, 1, 2, 0x3d4760);

// DECORATION
for (let i = 0; i < 12; i++) {
  const angle = i / 12 * Math.PI * 2;
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.5, 3.5, 8),
    materials.armor
  );
  pillar.position.set(Math.sin(angle) * 15.5, 1.75, Math.cos(angle) * 15.5);
  pillar.castShadow = true;
  scene.add(pillar);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.38),
    materials.purple
  );
  crystal.position.set(Math.sin(angle) * 15.5, 3.7, Math.cos(angle) * 15.5);
  scene.add(crystal);
}

// SHADOW CHARACTER
const player = new THREE.Group();
scene.add(player);

const body = new THREE.Group();
player.add(body);

function addPart(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Torso
addPart(body, new THREE.CylinderGeometry(0.43, 0.55, 1.05, 10), materials.dark, 0, 1.35, 0);
addPart(body, new THREE.BoxGeometry(0.82, 0.24, 0.55), materials.armor, 0, 1.65, 0);

// Chest armor
addPart(body, new THREE.BoxGeometry(0.55, 0.5, 0.12), materials.silver, 0, 1.45, -0.3);

// Head and hood
addPart(body, new THREE.SphereGeometry(0.4, 16, 12), materials.dark, 0, 2.2, 0);
addPart(body, new THREE.ConeGeometry(0.46, 0.75, 12), materials.dark, 0, 2.65, 0);

const mask = addPart(body, new THREE.BoxGeometry(0.42, 0.18, 0.12), materials.armor, 0, 2.12, -0.34);
addPart(body, new THREE.BoxGeometry(0.09, 0.045, 0.04), materials.purple, -0.11, 2.15, -0.415);
addPart(body, new THREE.BoxGeometry(0.09, 0.045, 0.04), materials.purple, 0.11, 2.15, -0.415);

// Cape
const cape = addPart(
  body,
  new THREE.ConeGeometry(0.72, 1.65, 4),
  materials.dark,
  0,
  0.85,
  0.48
);
cape.rotation.x = Math.PI;

// Arms
const leftArm = new THREE.Group();
leftArm.position.set(-0.55, 1.7, 0);
body.add(leftArm);
addPart(leftArm, new THREE.CylinderGeometry(0.13, 0.17, 0.75, 8), materials.dark, 0, -0.3, 0);
addPart(leftArm, new THREE.SphereGeometry(0.19, 10, 8), materials.armor, 0, -0.68, 0);

const rightArm = new THREE.Group();
rightArm.position.set(0.55, 1.7, 0);
body.add(rightArm);
addPart(rightArm, new THREE.CylinderGeometry(0.13, 0.17, 0.75, 8), materials.dark, 0, -0.3, 0);
addPart(rightArm, new THREE.SphereGeometry(0.19, 10, 8), materials.armor, 0, -0.68, 0);

// Legs
const legs = [];
for (const side of [-1, 1]) {
  const leg = new THREE.Group();
  leg.position.set(side * 0.23, 0.9, 0);
  body.add(leg);
  addPart(leg, new THREE.CylinderGeometry(0.16, 0.19, 0.8, 8), materials.dark, 0, -0.32, 0);
  addPart(leg, new THREE.BoxGeometry(0.3, 0.16, 0.43), materials.armor, 0, -0.72, -0.08);
  legs.push(leg);
}

// DAGGERS
function createDagger(parent, side) {
  const dagger = new THREE.Group();
  dagger.position.set(side * 0.62, 1.1, -0.1);
  dagger.rotation.x = -0.2;
  parent.add(dagger);

  addPart(dagger, new THREE.CylinderGeometry(0.055, 0.06, 0.32, 8), materials.dark, 0, 0, 0);
  addPart(dagger, new THREE.BoxGeometry(0.22, 0.07, 0.08), materials.silver, 0, 0.18, 0);

  const blade = addPart(
    dagger,
    new THREE.ConeGeometry(0.105, 0.65, 5),
    materials.purple,
    0,
    0.52,
    0
  );
  blade.rotation.z = Math.PI;
  return dagger;
}

const daggerLeft = createDagger(body, -1);
const daggerRight = createDagger(body, 1);

// PLAYER STATE
const state = {
  hp: 3200,
  maxHp: 3200,
  kos: 0,
  super: 0,
  yaw: 0,
  invisible: false,
  invisibleTime: 0,
  dashTime: 0,
  dashCooldown: 0,
  invisCooldown: 0,
  attackCooldown: 0,
  attackTime: 0,
  attackHit: false,
  superFlash: 0,
  moveX: 0,
  moveY: 0
};

const enemies = [];
const effects = [];

function makeEnemy(x, z) {
  const group = new THREE.Group();
  scene.add(group);

  addPart(group, new THREE.CylinderGeometry(0.4, 0.5, 1.05, 8), materials.red, 0, 1.2, 0);
  addPart(group, new THREE.SphereGeometry(0.34, 12, 10), materials.dark, 0, 2, 0);
  addPart(group, new THREE.BoxGeometry(0.4, 0.15, 0.1), materials.gold, 0, 1.95, -0.3);

  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.13, 0.16, 0.7, 8), materials.red, side * 0.5, 0.75, 0);
  }

  group.position.set(x, 0, z);

  const bar = new THREE.Group();
  const back = addPart(bar, new THREE.BoxGeometry(1.3, 0.12, 0.05), materials.dark, 0, 0, 0);
  const fill = addPart(bar, new THREE.BoxGeometry(1.2, 0.09, 0.07), materials.purple, 0, 0, -0.04);
  bar.position.set(0, 2.65, 0);
  group.add(bar);

  const enemy = {
    group,
    hp: 1350,
    maxHp: 1350,
    attackTimer: Math.random() + 0.5,
    fill,
    alive: true,
    phase: Math.random() * 6
  };

  enemies.push(enemy);
  return enemy;
}

makeEnemy(-4, -4);
makeEnemy(4, -5);
makeEnemy(-5, 4);
makeEnemy(5, 4);

// JOYSTICK
const stick = document.getElementById("stick");
const knob = document.getElementById("knob");
let stickPointer = null;

stick.addEventListener("pointerdown", event => {
  stickPointer = event.pointerId;
  stick.setPointerCapture(stickPointer);
  moveStick(event);
});

stick.addEventListener("pointermove", event => {
  if (event.pointerId === stickPointer) moveStick(event);
});

function moveStick(event) {
  const rect = stick.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = event.clientX - cx;
  const dy = event.clientY - cy;
  const distance = Math.min(42, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);

  const x = Math.cos(angle) * distance;
  const y = Math.sin(angle) * distance;

  knob.style.left = `${34 + x}px`;
  knob.style.top = `${34 + y}px`;

  state.moveX = x / 42;
  state.moveY = y / 42;
}

function releaseStick(event) {
  if (event.pointerId !== stickPointer) return;
  stickPointer = null;
  state.moveX = 0;
  state.moveY = 0;
  knob.style.left = "34px";
  knob.style.top = "34px";
}

stick.addEventListener("pointerup", releaseStick);
stick.addEventListener("pointercancel", releaseStick);

// CAMERA TOUCH
const cameraTouch = document.getElementById("camera-touch");
let cameraPointer = null;
let lastCameraX = 0;

cameraTouch.addEventListener("pointerdown", event => {
  cameraPointer = event.pointerId;
  lastCameraX = event.clientX;
  cameraTouch.setPointerCapture(cameraPointer);
});

cameraTouch.addEventListener("pointermove", event => {
  if (event.pointerId !== cameraPointer) return;
  const dx = event.clientX - lastCameraX;
  lastCameraX = event.clientX;
  state.yaw -= dx * 0.008;
});

cameraTouch.addEventListener("pointerup", () => cameraPointer = null);
cameraTouch.addEventListener("pointercancel", () => cameraPointer = null);

// HELPERS
function setMessage(text) {
  message.textContent = text;
}

function distance2D(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function canMoveTo(x, z, radius = 0.55) {
  if (Math.hypot(x, z) > 15.5) return false;

  for (const obstacle of obstacles) {
    if (Math.hypot(x - obstacle.x, z - obstacle.z) < radius + obstacle.radius) {
      return false;
    }
  }
  return true;
}

function createBurst(position, color = 0x9c38ff, count = 18) {
  for (let i = 0; i < count; i++) {
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(0.07 + Math.random() * 0.09, 6, 6),
      new THREE.MeshBasicMaterial({ color })
    );

    particle.position.copy(position);
    scene.add(particle);

    effects.push({
      mesh: particle,
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 7,
        Math.random() * 5,
        (Math.random() - 0.5) * 7
      ),
      life: 0.55
    });
  }
}

function updateEnemyBar(enemy) {
  const ratio = Math.max(0, enemy.hp / enemy.maxHp);
  enemy.fill.scale.x = ratio;
  enemy.fill.position.x = -0.6 * (1 - ratio);
}

function defeatEnemy(enemy) {
  enemy.alive = false;
  createBurst(enemy.group.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff526e, 25);
  scene.remove(enemy.group);
  state.kos++;
  state.super = Math.min(100, state.super + 20);
  koLabel.textContent = `K.-O. ${state.kos}`;
  setMessage("ADVERSAIRE ÉLIMINÉ !");
}

function damageEnemy(enemy, damage) {
  if (!enemy.alive) return;
  enemy.hp -= damage;
  updateEnemyBar(enemy);

  enemy.group.position.y = 0.15;
  setTimeout(() => {
    if (enemy.alive) enemy.group.position.y = 0;
  }, 80);

  if (enemy.hp <= 0) defeatEnemy(enemy);
}

// ATTACK: DOUBLE DAGGER
function attack() {
  if (state.attackCooldown > 0) return;

  state.attackCooldown = 0.48;
  state.attackTime = 0.28;
  state.attackHit = false;

  daggerLeft.rotation.z = -1.5;
  daggerRight.rotation.z = 1.5;

  setMessage("DOUBLE LAME !");
  const forward = new THREE.Vector3(
    Math.sin(state.yaw),
    0,
    -Math.cos(state.yaw)
  );

  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    const toEnemy = new THREE.Vector3(
      enemy.group.position.x - player.position.x,
      0,
      enemy.group.position.z - player.position.z
    );

    const distance = toEnemy.length();
    if (distance > 2.8 || distance < 0.01) continue;

    toEnemy.normalize();
    if (forward.dot(toEnemy) > 0.15) {
      damageEnemy(enemy, 450);
      createBurst(enemy.group.position.clone().add(new THREE.Vector3(0, 1.2, 0)));
      state.super = Math.min(100, state.super + 12);
    }
  }
}

document.getElementById("fire").addEventListener("pointerdown", event => {
  event.preventDefault();
  attack();
});

// DASH
const dashButton = document.getElementById("dash");

dashButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  if (state.dashCooldown > 0) return;

  state.dashTime = 0.24;
  state.dashCooldown = 3.5;
  createBurst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x38d9ff, 12);
  setMessage("PAS DE L'OMBRE !");
});

// INVISIBILITY
const invisButton = document.getElementById("invisible");

invisButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  if (state.invisCooldown > 0 || state.invisible) return;

  state.invisible = true;
  state.invisibleTime = 2.5;
  state.invisCooldown = 8;
  body.traverse(object => {
    if (object.isMesh) {
      object.material = object.material.clone();
      object.material.transparent = true;
      object.material.opacity = 0.22;
    }
  });

  setMessage("INVISIBILITÉ !");
  createBurst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x9c38ff, 25);
});

// SUPER
const superButton = document.getElementById("super");

superButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  if (state.super < 100) return;

  state.super = 0;
  state.superFlash = 0.8;
  setMessage("SUPER : TEMPÊTE DES OMBRES !");
  createBurst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xc36bff, 75);

  for (const enemy of enemies) {
    if (enemy.alive && distance2D(player.position, enemy.group.position) < 6.5) {
      damageEnemy(enemy, 900);
    }
  }
});

// PLAY
document.getElementById("play").addEventListener("click", () => {
  document.getElementById("start").style.display = "none";
  setMessage("SHADOW · AU COMBAT !");
});

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// GAME LOOP
const clock = new THREE.Clock();
let elapsed = 0;

function updatePlayer(dt) {
  state.attackCooldown = Math.max(0, state.attackCooldown - dt);
  state.dashCooldown = Math.max(0, state.dashCooldown - dt);
  state.invisCooldown = Math.max(0, state.invisCooldown - dt);
  state.attackTime = Math.max(0, state.attackTime - dt);

  if (state.attackTime === 0) {
    daggerLeft.rotation.z = THREE.MathUtils.damp(daggerLeft.rotation.z, 0, 12, dt);
    daggerRight.rotation.z = THREE.MathUtils.damp(daggerRight.rotation.z, 0, 12, dt);
  }

  if (state.invisible) {
    state.invisibleTime -= dt;
    if (state.invisibleTime <= 0) {
      state.invisible = false;
      body.traverse(object => {
        if (object.isMesh) {
          object.material.transparent = false;
          object.material.opacity = 1;
        }
      });
      setMessage("SHADOW RÉAPPARAÎT !");
    }
  }

  let forward = new THREE.Vector3(
    -Math.sin(state.yaw),
    0,
    -Math.cos(state.yaw)
  );

  let right = new THREE.Vector3(
    Math.cos(state.yaw),
    0,
    -Math.sin(state.yaw)
  );

  let move = new THREE.Vector3()
    .addScaledVector(right, state.moveX)
    .addScaledVector(forward, -state.moveY);

  if (move.length() > 1) move.normalize();

  let speed = 5.2;
  if (state.dashTime > 0) {
    state.dashTime -= dt;
    speed = 18;
    if (move.length() < 0.1) {
      move.copy(forward).multiplyScalar(-1);
    }
  }

  if (move.length() > 0.05) {
    const nx = player.position.x + move.x * speed * dt;
    const nz = player.position.z + move.z * speed * dt;

    if (canMoveTo(nx, player.position.z)) player.position.x = nx;
    if (canMoveTo(player.position.x, nz)) player.position.z = nz;

    player.rotation.y = Math.atan2(move.x, move.z);
  }

  const moving = move.length() > 0.1;
  const run = elapsed * 10;

  legs[0].rotation.x = moving ? Math.sin(run) * 0.65 : 0;
  legs[1].rotation.x = moving ? -Math.sin(run) * 0.65 : 0;
  leftArm.rotation.x = moving ? -Math.sin(run) * 0.35 : 0;
  rightArm.rotation.x = moving ? Math.sin(run) * 0.35 : 0;

  body.position.y = moving ? Math.abs(Math.sin(run * 2)) * 0.06 : 0;
  cape.rotation.z = moving ? Math.sin(run) * 0.08 : 0;

  camera.position.set(
    player.position.x + Math.sin(state.yaw) * 7,
    player.position.y + 4.1,
    player.position.z + Math.cos(state.yaw) * 7
  );

  camera.lookAt(
    player.position.x,
    player.position.y + 1.25,
    player.position.z
  );
}

function updateEnemies(dt) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    const dx = player.position.x - enemy.group.position.x;
    const dz = player.position.z - enemy.group.position.z;
    const distance = Math.hypot(dx, dz);

    enemy.phase += dt * 4;
    enemy.group.position.y = Math.sin(enemy.phase) * 0.035;

    if (distance > 1.45 && !state.invisible) {
      const nx = enemy.group.position.x + dx / distance * 1.8 * dt;
      const nz = enemy.group.position.z + dz / distance * 1.8 * dt;

      if (canMoveTo(nx, enemy.group.position.z, 0.5)) enemy.group.position.x = nx;
      if (canMoveTo(enemy.group.position.x, nz, 0.5)) enemy.group.position.z = nz;

      enemy.group.rotation.y = Math.atan2(dx, dz);
    }

    enemy.attackTimer -= dt;

    if (distance < 1.65 && enemy.attackTimer <= 0 && !state.invisible) {
      enemy.attackTimer = 1.1;
      state.hp = Math.max(0, state.hp - 140);
      hpLabel.textContent = `❤️ ${state.hp}`;
      createBurst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff526e, 8);

      if (state.hp <= 0) {
        setMessage("SHADOW EST À TERRE !");
      }
    }
  }
}

function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const effect = effects[i];
    effect.life -= dt;
    effect.mesh.position.addScaledVector(effect.velocity, dt);
    effect.velocity.y -= 9 * dt;
    effect.mesh.scale.multiplyScalar(0.985);

    if (effect.life <= 0) {
      scene.remove(effect.mesh);
      effect.mesh.geometry.dispose();
      effect.mesh.material.dispose();
      effects.splice(i, 1);
    }
  }
}

function updateButtons() {
  dashButton.textContent = state.dashCooldown > 0
    ? Math.ceil(state.dashCooldown)
    : "DASH";

  invisButton.textContent = state.invisible
    ? "FURTIF"
    : state.invisCooldown > 0
      ? Math.ceil(state.invisCooldown)
      : "OMBRE";

  superButton.disabled = state.super < 100;
  superButton.textContent = state.super >= 100
    ? "SUPER"
    : `${Math.floor(state.super)}%`;
}

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);
  elapsed += dt;

  updatePlayer(dt);
  updateEnemies(dt);
  updateEffects(dt);
  updateButtons();

  renderer.render(scene, camera);
}

player.position.set(0, 0, 0);
camera.position.set(0, 4, 7);
camera.lookAt(0, 1, 0);

animate();
