/**
 * three-hero-manifold.js — Ambient 3D Stochastic Manifold for Hero Background
 * Uses Three.js WebGL to render an undulating quantitative financial landscape
 */

(function () {
    'use strict';
  
    let scene, camera, renderer, mesh, wireframeMesh, particles;
    let container;
    let W, H;
    let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let clock;
    let isVisible = true;
    let animId = null;
  
    function init() {
      container = document.getElementById('hero-3d-manifold');
      if (!container || typeof THREE === 'undefined') return;
  
      W = container.clientWidth || window.innerWidth;
      H = container.clientHeight || window.innerHeight;
  
      clock = new THREE.Clock();
  
      // 1. Scene & Camera
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 1000);
      camera.position.set(0, -22, 18);
      camera.lookAt(0, 8, 0);
  
      // 2. Renderer
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(W, H);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);
  
      // 3. Create 3D Stochastic Manifold Geometry
      const gridX = 54;
      const gridY = 44;
      const geom = new THREE.PlaneGeometry(65, 55, gridX, gridY);
  
      // Store base positions for dynamic mathematical harmonic distortion
      geom.userData = {
        basePos: geom.attributes.position.clone()
      };
  
      // Material with subtle gold/bronze wireframe
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xc8a97e,
        wireframe: true,
        transparent: true,
        opacity: 0.16
      });
  
      wireframeMesh = new THREE.Mesh(geom, wireMat);
      wireframeMesh.rotation.x = -Math.PI * 0.32;
      wireframeMesh.position.set(0, -2, -5);
      scene.add(wireframeMesh);
  
      // 4. Subtle glowing point cloud on vertex intersections (representing market quotes)
      const ptMat = new THREE.PointsMaterial({
        color: 0x7ec8c8,
        size: 0.18,
        transparent: true,
        opacity: 0.35
      });
      particles = new THREE.Points(geom, ptMat);
      particles.rotation.x = wireframeMesh.rotation.x;
      particles.position.copy(wireframeMesh.position);
      scene.add(particles);
  
      // 5. Ambient and Point Lights for subtle depth
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambientLight);
  
      // Event listeners
      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('mousemove', onMouseMove, { passive: true });
  
      // Pause when scrolled past hero
      setupVisibilityObserver();
  
      // Run animation loop
      animate();
    }
  
    function onMouseMove(e) {
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      mouse.targetX = normX * 0.45;
      mouse.targetY = normY * 0.35;
    }
  
    function onResize() {
      if (!container || !renderer || !camera) return;
      W = container.clientWidth || window.innerWidth;
      H = container.clientHeight || window.innerHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    }
  
    function setupVisibilityObserver() {
      const heroWrapper = document.getElementById('hero-wrapper') || container;
      if (!('IntersectionObserver' in window)) return;
  
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isVisible = entry.isIntersecting;
          if (isVisible && !animId) {
            animate();
          }
        });
      }, { threshold: 0.05 });
  
      observer.observe(heroWrapper);
    }
  
    function animate() {
      if (!isVisible) {
        animId = null;
        return;
      }
  
      animId = requestAnimationFrame(animate);
  
      const t = clock.getElapsedTime() * 0.65;
  
      // Smooth camera tilt tracking mouse (lerp)
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;
  
      camera.position.x = mouse.x * 6;
      camera.position.y = -22 + mouse.y * 3.5;
      camera.lookAt(mouse.x * 2, 8, 0);
  
      // Mathematical wave deformation simulating stochastic volatility waves
      const geom = wireframeMesh.geometry;
      const pos = geom.attributes.position;
      const base = geom.userData.basePos;
  
      for (let i = 0; i < pos.count; i++) {
        const u = base.getX(i);
        const v = base.getY(i);
  
        // Superposition of harmonic modes: SABR / Heston volatility smile oscillation
        const z =
          Math.sin(u * 0.18 + t * 1.1) * Math.cos(v * 0.16 + t * 0.9) * 2.2 +
          Math.sin(u * 0.09 - t * 0.7 + v * 0.12) * 1.5 +
          Math.cos(Math.hypot(u, v) * 0.14 - t * 1.2) * 1.0;
  
        pos.setZ(i, z);
      }
  
      pos.needsUpdate = true;
  
      // Subtle drift rotation
      wireframeMesh.rotation.z = Math.sin(t * 0.2) * 0.04;
      particles.rotation.z = wireframeMesh.rotation.z;
  
      renderer.render(scene, camera);
    }
  
    // Initialize once DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  })();
  