/**
 * three-page-backgrounds.js — Ambient 3D WebGL Backgrounds for Experience & Skill Alignment Tabs
 * Lightweight, high-performance Three.js scenes rendered behind tab content.
 */

(function () {
  'use strict';

  // ─────────────────────────────────────────────
  // 1. EXPERIENCE TAB 3D BACKGROUND (Time-Lattice & Trajectory Nodes)
  // ─────────────────────────────────────────────
  let expScene, expCamera, expRenderer, expGroup, expAnimId = null;
  let expActive = false;
  let expMouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  function initExperienceBackground() {
    const container = document.getElementById('experience-3d-bg');
    if (!container || typeof THREE === 'undefined') return;

    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;

    expScene = new THREE.Scene();
    expCamera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1000);
    expCamera.position.set(0, 0, 45);

    expRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    expRenderer.setSize(W, H);
    expRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    expRenderer.setClearColor(0x000000, 0);
    container.appendChild(expRenderer.domElement);

    expGroup = new THREE.Group();
    expScene.add(expGroup);

    // 3D Time Grid Plane
    const grid = new THREE.GridHelper(90, 36, 0xc8a97e, 0x1f242d);
    grid.rotation.x = Math.PI * 0.42;
    grid.position.set(0, -10, -10);
    grid.material.opacity = 0.18;
    grid.material.transparent = true;
    expGroup.add(grid);

    // Trajectory curves connecting career nodes
    const curvePoints = [
      new THREE.Vector3(-25, -20, 0),
      new THREE.Vector3(-15, -8, 5),
      new THREE.Vector3(0, 4, -2),
      new THREE.Vector3(15, 12, 6),
      new THREE.Vector3(25, 22, 2)
    ];
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tubeGeom = new THREE.TubeGeometry(curve, 64, 0.25, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0xc8a97e,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });
    const tube = new THREE.Mesh(tubeGeom, tubeMat);
    expGroup.add(tube);

    // Milestone glowing particles
    const particleGeom = new THREE.BufferGeometry();
    const pCount = 50;
    const positions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const t = Math.random();
      const pt = curve.getPoint(t);
      positions[i * 3] = pt.x + (Math.random() - 0.5) * 6;
      positions[i * 3 + 1] = pt.y + (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = pt.z + (Math.random() - 0.5) * 6;
    }
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x7ec8c8,
      size: 0.5,
      transparent: true,
      opacity: 0.4
    });
    const pMesh = new THREE.Points(particleGeom, pMat);
    expGroup.add(pMesh);

    window.addEventListener('resize', onExpResize, { passive: true });
    window.addEventListener('mousemove', (e) => {
      expMouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      expMouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });
  }

  function onExpResize() {
    const container = document.getElementById('experience-3d-bg');
    if (!container || !expRenderer || !expCamera) return;
    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;
    expCamera.aspect = W / H;
    expCamera.updateProjectionMatrix();
    expRenderer.setSize(W, H);
  }

  function renderExperience() {
    if (!expActive) {
      expAnimId = null;
      return;
    }
    expAnimId = requestAnimationFrame(renderExperience);

    expMouse.x += (expMouse.targetX - expMouse.x) * 0.04;
    expMouse.y += (expMouse.targetY - expMouse.y) * 0.04;

    expGroup.rotation.y = expMouse.x * 0.12;
    expGroup.rotation.x = -expMouse.y * 0.08;
    expRenderer.render(expScene, expCamera);
  }

  // ─────────────────────────────────────────────
  // 2. SKILL ALIGNMENT TAB 3D BACKGROUND (Mathematical Polyhedron & Risk Lattice)
  // ─────────────────────────────────────────────
  let skillScene, skillCamera, skillRenderer, skillGroup, skillAnimId = null;
  let skillActive = false;
  let skillMouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  function initSkillsBackground() {
    const container = document.getElementById('skills-3d-bg');
    if (!container || typeof THREE === 'undefined') return;

    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;

    skillScene = new THREE.Scene();
    skillCamera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1000);
    skillCamera.position.set(0, 0, 48);

    skillRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    skillRenderer.setSize(W, H);
    skillRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    skillRenderer.setClearColor(0x000000, 0);
    container.appendChild(skillRenderer.domElement);

    skillGroup = new THREE.Group();
    skillScene.add(skillGroup);

    // Inner Icosahedron (Geometric Risk Manifold)
    const icoGeom = new THREE.IcosahedronGeometry(18, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0xc8a97e,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    });
    const icoMesh = new THREE.Mesh(icoGeom, icoMat);
    skillGroup.add(icoMesh);

    // Outer Concentric Orbit Ring
    const torusGeom = new THREE.TorusGeometry(26, 0.12, 16, 100);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0x7ec8c8,
      transparent: true,
      opacity: 0.2
    });
    const torusMesh1 = new THREE.Mesh(torusGeom, torusMat);
    torusMesh1.rotation.x = Math.PI * 0.35;
    skillGroup.add(torusMesh1);

    const torusMesh2 = new THREE.Mesh(torusGeom, torusMat);
    torusMesh2.rotation.y = Math.PI * 0.45;
    skillGroup.add(torusMesh2);

    // Vertex point cloud
    const ptsMat = new THREE.PointsMaterial({
      color: 0x7ec8c8,
      size: 0.65,
      transparent: true,
      opacity: 0.5
    });
    const pts = new THREE.Points(icoGeom, ptsMat);
    skillGroup.add(pts);

    window.addEventListener('resize', onSkillsResize, { passive: true });
    window.addEventListener('mousemove', (e) => {
      skillMouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      skillMouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });
  }

  function onSkillsResize() {
    const container = document.getElementById('skills-3d-bg');
    if (!container || !skillRenderer || !skillCamera) return;
    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;
    skillCamera.aspect = W / H;
    skillCamera.updateProjectionMatrix();
    skillRenderer.setSize(W, H);
  }

  function renderSkills() {
    if (!skillActive) {
      skillAnimId = null;
      return;
    }
    skillAnimId = requestAnimationFrame(renderSkills);

    skillMouse.x += (skillMouse.targetX - skillMouse.x) * 0.04;
    skillMouse.y += (skillMouse.targetY - skillMouse.y) * 0.04;

    skillGroup.rotation.y += 0.0025;
    skillGroup.rotation.x = -skillMouse.y * 0.15;
    skillGroup.rotation.z = skillMouse.x * 0.15;

    skillRenderer.render(skillScene, skillCamera);
  }

  // ─────────────────────────────────────────────
  // 3. PAGE VISIBILITY HOOK
  // ─────────────────────────────────────────────
  window.updatePageBackgrounds = function (activePageId) {
    expActive = (activePageId === 'experience-detail');
    skillActive = (activePageId === 'skills-overview');

    if (expActive && !expAnimId && expRenderer) {
      onExpResize();
      renderExperience();
    }
    if (skillActive && !skillAnimId && skillRenderer) {
      onSkillsResize();
      renderSkills();
    }
  };

  // Initialize once DOM is ready
  function initAll() {
    initExperienceBackground();
    initSkillsBackground();

    // Check if initial page is one of them
    const activePage = document.querySelector('.page.active');
    if (activePage) {
      window.updatePageBackgrounds(activePage.id);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
