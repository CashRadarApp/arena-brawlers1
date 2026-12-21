
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {
  const $ = id => document.getElementById(id);
  const arena = $("arena");

  let scene, camera, renderer;
  let running = false;
  let last = 0;
  let hp = 100;
  let ko = 0;
  let superCharge = 0;
  let bots = [];
  let shots = [];
  let particles = [];
  let move = { x: 0, y: 0 };
  let joystickId = null;
  let cameraAngle = 0;

  const clock = new THREE.Clock();
  const player = {
    x: 0, z: 5, speed: 6,
    face: 0, invuln: 0,
    mesh: null
  };

  const colors = [0xff554e, 0xffb43b, 0xb875ed, 0x47c9a7];

  // SCÈNE 3D
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x91b6d2);
  scene.fog = new THREE.Fog(0x91b6d2, 24, 65);

  camera = new THREE.PerspectiveCamera(
    65, window.innerWidth / window.innerHeight, 0.1, 150
  );

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  arena.innerHTML = "";
  arena.appendChild(renderer.domElement);

  Object.assign(arena.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    overflow: "hidden"
  });

  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "none";

  // LUMIÈRES
  scene.add(new THREE.HemisphereLight(0xdceeff, 0x40513b, 2));

  const sun = new THREE.DirectionalLight(0xffedcf, 3);
  sun.position.set(-12, 22, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -20;
  sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 20;
  sun.shadow.camera.bottom = -20;
  scene.add(sun);

  // MATÉRIAUX
  const materials = {
    grass: new THREE.MeshStandardMaterial({ color: 0x527f46, roughness: 1 }),
    wall: new THREE.MeshStandardMaterial({ color: 0x777d85, roughness: .9 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x986039, roughness: .9 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x57351f }),
    stone: new THREE.MeshStandardMaterial({ color: 0x858d94, roughness: 1 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x286b39, roughness: 1 })
  };

  function box(w, h, d, material, x, y, z, cast = true) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d), material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  // SOL ET ARÈNE
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    materials.grass
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(40, 40, 0x73945d, 0x668651);
  grid.position.y = .015;
  scene.add(grid);

  // MURS
  box(24, 2, .8, materials.wall, 0, 1, -12);
  box(24, 2, .8, materials.wall, 0, 1, 12);
  box(.8, 2, 24, materials.wall, -12, 1, 0);
  box(.8, 2, 24, materials.wall, 12, 1, 0);

  // CAISSES
  function crate(x, z) {
    box(1.7, 1.5, 1.7, materials.darkWood, x, .75, z);
    box(1.5, 1.3, 1.5, materials.wood, x, .8, z);
    box(1.6, .13, .13, materials.darkWood, x, .8, z);
    box(.13, 1.4, .13, materials.darkWood, x, .8, z);
  }

  crate(-5, -4);
  crate(5, -3);
  crate(-5, 4);
  crate(5, 5);
  crate(0, -7);

  // ROCHERS
  function rock(x, z, size = 1) {
    const mesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(size, 1),
      materials.stone
    );
    mesh.position.set(x, size * .65, z);
    mesh.scale.y = .75;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  rock(-8, 0, 1.3);
  rock(8, 1, 1.2);
  rock(0, 8, 1.1);
  rock(-8, -8, 1);

  // BUISSONS
  function bush(x, z) {
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(.65, 12, 10),
        materials.leaf
      );
      leaf.position.set(
        x + (Math.random() - .5) * 1.1,
        .55 + Math.random() * .25,
        z + (Math.random() - .5) * 1.1
      );
      leaf.scale.y = .75;
      leaf.castShadow = true;
      scene.add(leaf);
    }
  }

  bush(-8, 7);
  bush(8, -7);
  bush(-8, -3);
  bush(8, 7);

  // PERSONNAGE 3D
  function makeCharacter(color, isPlayer = false) {
    const group = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color,
      roughness: .55,
      metalness: .05
    });

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x253448,
      roughness: .7
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(.48, .8, 5, 12),
      bodyMat
    );
    body.position.y = 1.15;
    body.castShadow = true;
    group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(.38, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xe7b995 })
    );
    head.position.y = 2.05;
    head.castShadow = true;
    group.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      darkMat
    );
    hair.position.y = 2.22;
    group.add(hair);

    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x17243a });

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(.045, 8, 8),
        eyeMat
      );
      eye.position.set(side * .14, 2.07, .33);
      group.add(eye);
    }

    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(.43, .08, 8, 20),
      darkMat
    );
    belt.rotation.x = Math.PI / 2;
    belt.position.y = .85;
    group.add(belt);

    if (isPlayer) {
      const badge = new THREE.Mesh(
        new THREE.SphereGeometry(.13, 12, 10),
        new THREE.MeshStandardMaterial({
          color: 0xffdc55,
          emissive: 0x8c5c00
        })
      );
      badge.position.y = 2.65;
      group.add(badge);
    }

    scene.add(group);
    return group;
  }

  player.mesh = makeCharacter(0x258bea, true);
  player.mesh.position.set(0, 0, 5);

  // BOTS
  function spawnBots() {
    bots.forEach(b => scene.remove(b.mesh));
    bots = [];

    for (let i = 0; i < 4; i++) {
      const x = (i % 2 === 0 ? -6 : 6);
      const z = i < 2 ? -7 : -2;

      const mesh = makeCharacter(colors[i]);
      mesh.position.set(x, 0, z);

      bots.push({
        x, z, hp: 2,
        speed: 1.8 + Math.random() * .6,
        mesh,
        hit: 0
      });
    }
  }

  // PROJECTILES
  const shotMaterial = new THREE.MeshStandardMaterial({
    color: 0xffe66d,
    emissive: 0xffa900,
    emissiveIntensity: 2
  });

  function shoot() {
    if (!running) return;

    const target = bots.reduce((best, b) => {
      const d = Math.hypot(b.x - player.x, b.z - player.z);
      return !best || d < best.d ? { bot: b, d } : best;
    }, null);

    let dx = Math.sin(player.face);
    let dz = Math.cos(player.face);

    if (target) {
      const angle = Math.atan2(
        target.bot.x - player.x,
        target.bot.z - player.z
      );
      dx = Math.sin(angle);
      dz = Math.cos(angle);
    }

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(.16, 12, 10),
      shotMaterial
    );

    mesh.position.set(
      player.x + dx * .8,
      1.35,
      player.z + dz * .8
    );

    scene.add(mesh);
    shots.push({ mesh, dx, dz, life: 2 });
  }

  // PARTICULES
  function burst(x, z, color) {
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(.09, 6, 6),
        new THREE.MeshBasicMaterial({ color })
      );

      mesh.position.set(x, 1, z);
      scene.add(mesh);

      particles.push({
        mesh,
        vx: (Math.random() - .5) * 5,
        vy: Math.random() * 4,
        vz: (Math.random() - .5) * 5,
        life: .7
      });
    }
  }

  function updateHud() {
    $("ko").textContent = "K.-O. " + ko;
    $("hp").textContent = "❤️ " + Math.ceil(hp);
    $("super").disabled = superCharge < 100;
    $("super").textContent =
      superCharge >= 100 ? "SUPER!" : Math.floor(superCharge) + "%";
  }

  function reset() {
    hp = 100;
    ko = 0;
    superCharge = 0;
    player.x = 0;
    player.z = 5;
    player.face = 0;
    player.invuln = 0;

    shots.forEach(s => scene.remove(s.mesh));
    particles.forEach(p => scene.remove(p.mesh));
    shots = [];
    particles = [];

    player.mesh.position.set(0, 0, 5);
    spawnBots();
    updateHud();
  }

  // CAMÉRA TROISIÈME PERSONNE
  function updateCamera(dt) {
    const desiredAngle = player.face + cameraAngle;

    const distance = 7;
    const height = 4;

    const target = new THREE.Vector3(
      player.x - Math.sin(desiredAngle) * distance,
      height,
      player.z - Math.cos(desiredAngle) * distance
    );

    camera.position.lerp(target, Math.min(1, dt * 5));

    camera.lookAt(
      player.x,
      1.2,
      player.z
    );
  }

  // COMBATS
  function superMove() {
    if (!running || superCharge < 100) return;

    superCharge = 0;

    bots.forEach(b => {
      const d = Math.hypot(b.x - player.x, b.z - player.z);

      if (d < 5) {
        b.hp -= 2;
        if (b.hp <= 0) {
          ko++;
          burst(b.x, b.z, colors[0]);
          scene.remove(b.mesh);
        }
      }
    });

    bots = bots.filter(b => b.hp > 0);
    burst(player.x, player.z, 0xc98bff);
    updateHud();
  }

  function update(dt) {
    if (!running) return;

    // DÉPLACEMENT RELATIF À LA CAMÉRA
    const forward = -move.y;
    const sideways = move.x;

    const angle = player.face;

    const dx =
      Math.sin(angle) * forward +
      Math.cos(angle) * sideways;

    const dz =
      Math.cos(angle) * forward -
      Math.sin(angle) * sideways;

    const length = Math.hypot(dx, dz);

    if (length > .05) {
      player.x += dx / Math.max(1, length) * player.speed * dt;
      player.z += dz / Math.max(1, length) * player.speed * dt;

      player.face = Math.atan2(dx, dz);
    }

    player.x = THREE.MathUtils.clamp(player.x, -10.5, 10.5);
    player.z = THREE.MathUtils.clamp(player.z, -10.5, 10.5);

    player.mesh.position.set(player.x, 0, player.z);
    player.mesh.rotation.y = player.face;

    // BOTS
    bots.forEach(b => {
      const dx = player.x - b.x;
      const dz = player.z - b.z;
      const d = Math.hypot(dx, dz) || 1;

      if (d > 1.3) {
        b.x += dx / d * b.speed * dt;
        b.z += dz / d * b.speed * dt;
      } else if (player.invuln <= 0) {
        hp = Math.max(0, hp - 15);
        player.invuln = .55;
      }

      b.mesh.position.set(b.x, 0, b.z);
      b.mesh.rotation.y = Math.atan2(dx, dz);
      b.hit = Math.max(0, b.hit - dt);
    });

    player.invuln = Math.max(0, player.invuln - dt);

    // TIRS
    shots.forEach(s => {
      s.mesh.position.x += s.dx * 12 * dt;
      s.mesh.position.z += s.dz * 12 * dt;
      s.life -= dt;

      for (let i = bots.length - 1; i >= 0; i--) {
        const b = bots[i];

        const d = Math.hypot(
          s.mesh.position.x - b.x,
          s.mesh.position.z - b.z
        );

        if (d < .9) {
          b.hp--;
          s.life = 0;
          superCharge = Math.min(100, superCharge + 15);

          if (b.hp <= 0) {
            ko++;
            burst(b.x, b.z, 0xffa64b);
            scene.remove(b.mesh);
            bots.splice(i, 1);
          }
          break;
        }
      }
    });

    shots = shots.filter(s => {
      if (s.life <= 0 || Math.abs(s.mesh.position.x) > 15 ||
          Math.abs(s.mesh.position.z) > 15) {
        scene.remove(s.mesh);
        return false;
      }
      return true;
    });

    particles.forEach(p => {
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 8 * dt;
      p.life -= dt;
    });

    particles = particles.filter(p => {
      if (p.life <= 0) {
        scene.remove(p.mesh);
        return false;
      }
      return true;
    });

    if (bots.length === 0) {
      $("message").textContent = "Vague suivante !";
      spawnBots();
      setTimeout(() => {
        if (running) $("message").textContent = "";
      }, 1200);
    }

    if (hp <= 0) {
      running = false;
      $("message").textContent = "K.-O. ! Recommence le combat.";
      $("start").style.display = "grid";
    }

    updateHud();
  }

  // JOYSTICK
  const stick = $("stick");
  const knob = $("knob");

  function joystick(e) {
    const r = stick.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);

    const max = 43;
    const len = Math.hypot(dx, dy);

    if (len > max) {
      dx = dx / len * max;
      dy = dy / len * max;
    }

    move.x = dx / max;
    move.y = dy / max;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  }

  stick.addEventListener("pointerdown", e => {
    e.preventDefault();
    joystickId = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    joystick(e);
  });

  stick.addEventListener("pointermove", e => {
    if (e.pointerId === joystickId) joystick(e);
  });

  function releaseStick(e) {
    if (e.pointerId === joystickId) {
      joystickId = null;
      move = { x: 0, y: 0 };
      knob.style.transform = "translate(0,0)";
    }
  }

  stick.addEventListener("pointerup", releaseStick);
  stick.addEventListener("pointercancel", releaseStick);

  $("fire").addEventListener("pointerdown", e => {
    e.preventDefault();
    shoot();
  });

  $("super").addEventListener("pointerdown", e => {
    e.preventDefault();
    superMove();
  });

  $("play").addEventListener("click", () => {
    reset();
    running = true;
    $("start").style.display = "none";
    $("message").textContent = "Élimine les bots !";
  });

  // REDIMENSIONNEMENT
  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  window.addEventListener("resize", resize);

  // BOUCLE DU JEU
  function frame() {
    const dt = Math.min(clock.getDelta(), .04);

    update(dt);
    updateCamera(dt);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  spawnBots();
  updateHud();
  updateCamera(.1);
  frame();

})();
