/**
 * three-quant-lab.js — Informative 3D Quantitative Architecture & Knowledge Hub
 * Unifies:
 *  1. Quant Framework Constellation (Stochastic Calculus, Pricing, Risk, Microstructure)
 *  2. Financial Engineering Pipeline (3D Layered Architecture from Market Data to Multi-Agent AI)
 *  3. Mathematical Theorems & Foundations Dossier (Black-Scholes, Itô's Lemma, Feynman-Kac, SABR)
 */

(function () {
    'use strict';
  
    let viewport;
    let scene, camera, renderer;
    let activeGroup;
    let raycaster, mouseNorm;
    let currentMode = 'framework'; // 'framework' | 'pipeline' | 'theorems'
    let isDragging = false;
    let previousMousePos = { x: 0, y: 0 };
    let spherical = { radius: 32, theta: Math.PI * 0.25, phi: Math.PI * 0.35 };
    let targetSpherical = { radius: 32, theta: Math.PI * 0.25, phi: Math.PI * 0.35 };
    let lookTarget = new THREE.Vector3(0, 0, 0);
    let activeNodeIndex = 0;
    let interactiveObjects = [];
    let clock;
    let animId = null;
    let isVisible = true;
  
    // ─────────────────────────────────────────────
    // QUANTITATIVE KNOWLEDGE DATASETS
    // ─────────────────────────────────────────────
    const FRAMEWORK_DATA = [
      {
        title: "Stochastic Calculus & Pricing Models",
        subtitle: "Continuous-Time Mathematical Finance & Martingale Pricing",
        math: "dS_t = \\mu S_t dt + \\sigma S_t dW_t \\quad \\big| \\quad V(S,t) = e^{-r(T-t)}\\mathbb{E}^\\mathbb{Q}\\left[\\Phi(S_T) \\mid \\mathcal{F}_t\\right]",
        desc: "Formulation of asset dynamics under risk-neutral measures. Utilizing Itô integration, change of numéraire via Girsanov theorem, and Feynman-Kac stochastic representation to value non-linear contingent claims.",
        applied: "Built Monte Carlo risk models and deterministic PDE solvers for complex asset payoffs and structured scenarios at EY and research publications.",
        metrics: ["Itô SDEs", "Martingale Measures", "Fokker-Planck", "Monte Carlo"]
      },
      {
        title: "Derivatives Dynamics & Volatility Surfaces",
        subtitle: "SABR Model, Implied Volatility Smiles & Greeks Hedging",
        math: "dF_t = \\sigma_t F_t^\\beta dW_t^{(1)}, \\quad d\\sigma_t = \\alpha \\sigma_t dW_t^{(2)}, \\quad d\\langle W^{(1)}, W^{(2)} \\rangle_t = \\rho dt",
        desc: "Calibration of implied volatility surfaces across strikes and maturities. Modeling market skew and kurtosis with SABR, local volatility, and calculating higher-order Greeks (Delta, Gamma, Vega, Vanna, Volga) for dynamic delta-neutral hedging.",
        applied: "Engineered Black-Scholes interactive visual engines and 3D volatility surface generators for derivatives analytics.",
        metrics: ["SABR Calibration", "Higher-Order Greeks", "Local Volatility", "Smile Dynamics"]
      },
      {
        title: "Quantitative Risk & Network Contagion",
        subtitle: "Probabilistic Loss Quantification & Systemic Bank Cascades",
        math: "\\text{VaR}_\\alpha(X) = \\inf\\{x \\in \\mathbb{R} : P(X > x) \\le 1-\\alpha\\}, \\quad \\Lambda_{ij} = \\sum_k W_{ik} \\cdot \\Theta(p_k - c_k)",
        desc: "Quantifying tail-risk distributions using Value at Risk (VaR), Conditional VaR (Expected Shortfall), and graph-theoretical systemic contagion models that evaluate cascading default probabilities across interconnected financial institutions.",
        applied: "Designed probabilistic risk systems with Monte Carlo stress-testing at EY; currently overseeing EWRA financial crime analytics and case prioritization at HSBC.",
        metrics: ["VaR & CVaR", "Contagion Networks", "Monte Carlo Stress", "EWRA Analytics"]
      },
      {
        title: "Market Microstructure & Order Book Flow",
        subtitle: "Limit Order Books, Liquidity Dynamics & Optimal Execution",
        math: "\\Delta P_t = \\lambda \\cdot \\text{OFI}_t + \\epsilon_t, \\quad \\min_{\\{v_t\\}} \\mathbb{E}\\left[ \\text{Cost} \\right] + \\gamma \\text{Var}\\left[ \\text{Cost} \\right]",
        desc: "Analyzing discrete Level-2 and Level-3 limit order book dynamics, bid-ask spread formation, order flow imbalance (OFI), and optimal trade scheduling algorithms (Almgren-Chriss, TWAP/VWAP) to minimize slippage and adverse market impact.",
        applied: "Developed simulation engines for algorithmic trading battles, order book liquidity matching, and institutional execution cost modeling.",
        metrics: ["Order Flow Imbalance", "Almgren-Chriss", "L2/L3 Microstructure", "Liquidity Profiling"]
      }
    ];
  
    const PIPELINE_DATA = [
      {
        title: "Layer 01: Market Microstructure & Ingestion",
        subtitle: "High-Throughput Order Book Feeds & Feature Engineering",
        math: "\\text{Feed}: \\; \\mathcal{M}_t = \\{ (p_i^b, v_i^b)_{i=1}^K, \\, (p_j^a, v_j^a)_{j=1}^K \\} \\;\\longrightarrow\\; \\text{Order Flow Imbalance, Spread, Depth}",
        desc: "Ingests real-time and historical tick-level data, cleans tick anomalies, computes instantaneous spread, liquidity depth, and order book imbalance metrics.",
        applied: "Underpins our real-time simulation engines and algorithmic execution models.",
        metrics: ["Tick Processing", "L2 Order Books", "Imbalance Feeds", "Low Latency"]
      },
      {
        title: "Layer 02: Quantitative Modeling & Stochastic Engines",
        subtitle: "Monte Carlo Paths, PDE Solvers & Volatility Calibration",
        math: "\\mathcal{S}_{t+\\Delta t} = \\mathcal{S}_t \\exp\\left( (r - \\tfrac{1}{2}\\sigma^2)\\Delta t + \\sigma\\sqrt{\\Delta t}Z \\right), \\quad Z \\sim \\mathcal{N}(0,1)",
        desc: "The computational core executing numerical methods: stochastic differential equation discretization, Monte Carlo path generators, and Black-Scholes PDE finite-difference algorithms.",
        applied: "Forms the mathematical backbone of our deployed options valuation and wealth simulators.",
        metrics: ["GBM Simulation", "PDE Solvers", "SABR Slices", "Numerical Methods"]
      },
      {
        title: "Layer 03: Risk Quantification & Hedging Engine",
        subtitle: "Portfolio Sensitivities, Greeks & Systemic Stress Testing",
        math: "\\Pi_t = V_t - \\Delta_t S_t, \\quad \\text{VaR}_{99\\%}, \\quad \\text{CVaR}, \\quad \\mathcal{H} = \\{\\Delta, \\Gamma, \\nu, \\Theta, \\rho\\}",
        desc: "Computes continuous Greeks, portfolio delta/gamma neutrality, tail risk distributions, and systemic default network graphs.",
        applied: "Applied in enterprise risk quantification at EY and financial crime analytics at HSBC.",
        metrics: ["Greeks Hedging", "Tail Risk", "Network Contagion", "Compliance Metrics"]
      },
      {
        title: "Layer 04: Multi-Agent GenAI & Decision Systems",
        subtitle: "Schema-Aware Text-to-SQL, Multi-Table Synthesis & Executive Briefs",
        math: "\\text{Query} \\;\\longrightarrow\\; \\text{Agentic Plan} \\;\\longrightarrow\\; \\text{Text-to-SQL} \\;\\longrightarrow\\; \\text{Vector DB RAG} \\;\\longrightarrow\\; \\text{PDF Dossier}",
        desc: "Multi-agent LLM systems with schema-aware understanding of multi-table financial databases, automated SQL generation, statistical verification, and client-ready reporting.",
        applied: "Production Multi-Agentic GenAI and RAG systems built at HSBC for EWRA financial crime intelligence.",
        metrics: ["Multi-Agent AI", "Text-to-SQL", "Financial RAG", "Automated Reporting"]
      }
    ];
  
    const THEOREMS_DATA = [
      {
        title: "Black-Scholes-Merton PDE",
        subtitle: "No-Arbitrage Derivative Pricing Foundation",
        math: "\\frac{\\partial V}{\\partial t} + \\frac{1}{2}\\sigma^2 S^2 \\frac{\\partial^2 V}{\\partial S^2} + r S \\frac{\\partial V}{\\partial S} - r V = 0",
        desc: "Shows that under a continuously rebalanced delta-hedged portfolio $\\Pi = V - \\Delta S$, the stochastic term $dW_t$ cancels out completely, leading to a deterministic parabolic partial differential equation whose solution yields exact European option prices.",
        applied: "Fundamental reference model for our Black-Scholes Visual Explainer and derivatives analytics tools.",
        metrics: ["No-Arbitrage", "Delta Neutrality", "Parabolic PDE", "Closed-Form Solution"]
      },
      {
        title: "Itô's Lemma",
        subtitle: "The Fundamental Theorem of Stochastic Calculus",
        math: "df(S_t, t) = \\left( \\frac{\\partial f}{\\partial t} + \\mu S_t \\frac{\\partial f}{\\partial S} + \\frac{1}{2}\\sigma^2 S_t^2 \\frac{\\partial^2 f}{\\partial S^2} \\right) dt + \\sigma S_t \\frac{\\partial f}{\\partial S} dW_t",
        desc: "Unlike standard calculus where higher-order differentials vanish, $(dW_t)^2 = dt$ under quadratic variation. This extra term $\\frac{1}{2}\\sigma^2 S^2 f''$ is the mathematical origin of convexity (Gamma) in options theory.",
        applied: "Core engine for deriving stochastic drift-diffusion equations and asset volatility dynamics.",
        metrics: ["Quadratic Variation", "Convexity / Gamma", "Stochastic Chain Rule", "Diffusion Analysis"]
      },
      {
        title: "Feynman-Kac Theorem",
        subtitle: "Bridge Between Stochastic Simulation & Deterministic PDEs",
        math: "u(x, t) = \\mathbb{E}^\\mathbb{Q}\\left[ \\exp\\left(-\\int_t^T r(s)ds\\right) \\psi(X_T) \\;\\middle|\\; X_t = x \\right]",
        desc: "Establishes a rigorous mathematical equivalence between solving a parabolic boundary-value PDE and evaluating the conditional expectation of a stochastic process via Monte Carlo simulation.",
        applied: "Enables interchangeable choice between fast numerical PDE finite difference solvers and flexible Monte Carlo path simulation.",
        metrics: ["PDE-Expectation Bridge", "Monte Carlo Duality", "Terminal Value Mapping", "Risk-Neutral Pricing"]
      },
      {
        title: "SABR Model Dynamics",
        subtitle: "Stochastic Alpha, Beta, Rho Model for Volatility Skew",
        math: "dF_t = \\sigma_t F_t^\\beta dW_t, \\quad d\\sigma_t = \\alpha \\sigma_t dZ_t, \\quad d\\langle W, Z \\rangle_t = \\rho dt",
        desc: "Overcomes Black-Scholes constant volatility limitation by treating volatility itself as a geometric Brownian motion with volatility-of-volatility $\\alpha$ and correlation $\\rho$, capturing steep asymmetric market smiles.",
        applied: "Utilized in our Volatility Surface Builder to calibrate implied vol curves for institutional equity and FX options.",
        metrics: ["Stochastic Volatility", "Smile / Skew Calibration", "Vol-of-Vol (\\alpha)", "Asset-Vol Correlation (\\rho)"]
      }
    ];
  
    function init() {
      viewport = document.getElementById('quant-hub-viewport');
      if (!viewport || typeof THREE === 'undefined') return;
  
      clock = new THREE.Clock();
      raycaster = new THREE.Raycaster();
      mouseNorm = new THREE.Vector2(-999, -999);
  
      const W = viewport.clientWidth;
      const H = viewport.clientHeight;
  
      // 1. Scene & Camera
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, W / H, 0.5, 500);
      updateCameraPosition();
  
      // 2. Renderer
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(W, H);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x090a0d, 1);
      viewport.appendChild(renderer.domElement);
  
      // 3. Ambient Lighting & Environment
      const amb = new THREE.AmbientLight(0xffffff, 0.7);
      scene.add(amb);
  
      const dir1 = new THREE.DirectionalLight(0xc8a97e, 1.3);
      dir1.position.set(20, 30, 25);
      scene.add(dir1);
  
      const dir2 = new THREE.DirectionalLight(0x7ec8c8, 1.1);
      dir2.position.set(-25, -15, -20);
      scene.add(dir2);
  
      // 4. Active Object Group
      activeGroup = new THREE.Group();
      scene.add(activeGroup);
  
      // 5. Build Default Model: Framework Constellation
      buildFrameworkConstellation();
  
      // 6. Setup Controls
      setupOrbitControls();
      setupDOMControls();
  
      // 7. Resize & Visibility
      window.addEventListener('resize', onResize, { passive: true });
      setupVisibilityObserver();
  
      // 8. Start Loop
      animate();
    }
  
    // ─────────────────────────────────────────────
    // 1. 3D QUANT FRAMEWORK CONSTELLATION
    // ─────────────────────────────────────────────
    function buildFrameworkConstellation() {
      clearActiveGroup();
      interactiveObjects = [];
  
      // Central Quantitative Core Sphere
      const coreGeom = new THREE.IcosahedronGeometry(3.2, 2);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x161b22,
        roughness: 0.25,
        metalness: 0.85,
        wireframe: true
      });
      const coreMesh = new THREE.Mesh(coreGeom, coreMat);
      activeGroup.add(coreMesh);
  
      // Core pulsing glow
      const corePtsMat = new THREE.PointsMaterial({ color: 0xc8a97e, size: 0.35 });
      const corePts = new THREE.Points(coreGeom, corePtsMat);
      activeGroup.add(corePts);
  
      // 4 Major Orbital Nodes
      const radius = 13.5;
      const angles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  
      angles.forEach((angle, i) => {
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = (i % 2 === 0 ? 2.5 : -2.5);
  
        // Node Sphere
        const nodeGeom = new THREE.SphereGeometry(1.6, 24, 24);
        const isSelected = i === activeNodeIndex;
        const nodeMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0xc8a97e : 0x7ec8c8,
          emissive: isSelected ? 0xc8a97e : 0x7ec8c8,
          emissiveIntensity: isSelected ? 0.45 : 0.2,
          roughness: 0.2,
          metalness: 0.8
        });
        const nodeMesh = new THREE.Mesh(nodeGeom, nodeMat);
        nodeMesh.position.set(x, y, z);
        nodeMesh.userData = { nodeIndex: i, type: 'framework-node' };
        activeGroup.add(nodeMesh);
        interactiveObjects.push(nodeMesh);
  
        // Orbital Ring surrounding node
        const ringGeom = new THREE.TorusGeometry(2.4, 0.08, 16, 48);
        const ringMat = new THREE.MeshBasicMaterial({
          color: isSelected ? 0xc8a97e : 0x7ec8c8,
          transparent: true,
          opacity: isSelected ? 0.7 : 0.35
        });
        const ring = new THREE.Mesh(ringGeom, ringMat);
        ring.position.copy(nodeMesh.position);
        ring.rotation.x = Math.PI * 0.4;
        activeGroup.add(ring);
  
        // Connecting mathematical wire to central core
        const lineGeom = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(x, y, z)
        ]);
        const lineMat = new THREE.LineBasicMaterial({
          color: isSelected ? 0xc8a97e : 0x7ec8c8,
          transparent: true,
          opacity: isSelected ? 0.65 : 0.25
        });
        const line = new THREE.Line(lineGeom, lineMat);
        activeGroup.add(line);
      });
  
      // Outer orbital boundary ring
      const orbitGeom = new THREE.RingGeometry(radius - 0.06, radius + 0.06, 64);
      const orbitMat = new THREE.MeshBasicMaterial({ color: 0x1f242d, side: THREE.DoubleSide });
      const orbit = new THREE.Mesh(orbitGeom, orbitMat);
      orbit.rotation.x = Math.PI / 2;
      activeGroup.add(orbit);
  
      displayDossierCard(FRAMEWORK_DATA[activeNodeIndex], 'Framework Pillar ' + (activeNodeIndex + 1));
    }
  
    // ─────────────────────────────────────────────
    // 2. 3D LAYERED FINANCIAL ENGINEERING PIPELINE
    // ─────────────────────────────────────────────
    function buildPipelineStack() {
      clearActiveGroup();
      interactiveObjects = [];
  
      const layerCount = 4;
      const layerSpacing = 3.6;
  
      for (let i = 0; i < layerCount; i++) {
        const y = (i - (layerCount - 1) / 2) * layerSpacing;
        const isSelected = i === activeNodeIndex;
  
        // Layer Plane Base
        const planeGeom = new THREE.BoxGeometry(22, 0.45, 14);
        const planeMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x1d222b : 0x12151b,
          roughness: 0.3,
          metalness: 0.8,
          transparent: true,
          opacity: 0.88
        });
        const plane = new THREE.Mesh(planeGeom, planeMat);
        plane.position.set(0, y, 0);
        plane.userData = { nodeIndex: i, type: 'pipeline-layer' };
        activeGroup.add(plane);
        interactiveObjects.push(plane);
  
        // Glowing border contour
        const edgeGeom = new THREE.EdgesGeometry(planeGeom);
        const edgeMat = new THREE.LineBasicMaterial({
          color: isSelected ? 0xc8a97e : 0x7ec8c8,
          linewidth: isSelected ? 2 : 1,
          transparent: true,
          opacity: isSelected ? 0.9 : 0.35
        });
        const edge = new THREE.LineSegments(edgeGeom, edgeMat);
        edge.position.copy(plane.position);
        activeGroup.add(edge);
  
        // Internal wireframe grid on layer surface
        const subGrid = new THREE.GridHelper(16, 10, isSelected ? 0xc8a97e : 0x7ec8c8, 0x1c212a);
        subGrid.position.set(0, y + 0.25, 0);
        subGrid.material.opacity = isSelected ? 0.45 : 0.15;
        subGrid.material.transparent = true;
        activeGroup.add(subGrid);
      }
  
      displayDossierCard(PIPELINE_DATA[activeNodeIndex], 'Engineering Layer 0' + (activeNodeIndex + 1));
    }
  
    // ─────────────────────────────────────────────
    // 3. 3D MATHEMATICAL THEOREMS DOSSIER
    // ─────────────────────────────────────────────
    function buildTheoremsGallery() {
      clearActiveGroup();
      interactiveObjects = [];
  
      const theoremCount = 4;
      const arcRadius = 14;
  
      for (let i = 0; i < theoremCount; i++) {
        const angle = (i - (theoremCount - 1) / 2) * 0.55;
        const x = Math.sin(angle) * arcRadius;
        const z = Math.cos(angle) * arcRadius - arcRadius * 0.8;
        const isSelected = i === activeNodeIndex;
  
        // Card Mesh
        const cardGeom = new THREE.BoxGeometry(6.2, 8.8, 0.35);
        const cardMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x1f2530 : 0x11141a,
          roughness: 0.35,
          metalness: 0.75,
          transparent: true,
          opacity: 0.92
        });
        const card = new THREE.Mesh(cardGeom, cardMat);
        card.position.set(x, isSelected ? 1.0 : 0, z);
        card.rotation.y = angle * 0.9;
        card.userData = { nodeIndex: i, type: 'theorem-card' };
        activeGroup.add(card);
        interactiveObjects.push(card);
  
        // Glowing Card Frame
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(cardGeom),
          new THREE.LineBasicMaterial({
            color: isSelected ? 0xc8a97e : 0x7ec8c8,
            transparent: true,
            opacity: isSelected ? 0.9 : 0.35
          })
        );
        edges.position.copy(card.position);
        edges.rotation.copy(card.rotation);
        activeGroup.add(edges);
      }
  
      displayDossierCard(THEOREMS_DATA[activeNodeIndex], 'Mathematical Theorem ' + (activeNodeIndex + 1));
    }
  
    function clearActiveGroup() {
      while (activeGroup.children.length > 0) {
        const obj = activeGroup.children[0];
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
        activeGroup.remove(obj);
      }
    }
  
    // ─────────────────────────────────────────────
    // DISPLAY INFORMATION IN DOSSIER PANEL
    // ─────────────────────────────────────────────
    function displayDossierCard(data, tagText) {
      const elTag = document.getElementById('qh-dossier-tag');
      const elTitle = document.getElementById('qh-dossier-title');
      const elSubtitle = document.getElementById('qh-dossier-subtitle');
      const elMath = document.getElementById('qh-dossier-math');
      const elDesc = document.getElementById('qh-dossier-desc');
      const elApplied = document.getElementById('qh-dossier-applied');
      const elPills = document.getElementById('qh-dossier-pills');
  
      if (elTag) elTag.textContent = tagText || 'Quantitative Domain';
      if (elTitle) elTitle.textContent = data.title;
      if (elSubtitle) elSubtitle.textContent = data.subtitle;
      if (elMath) elMath.textContent = data.math;
      if (elDesc) elDesc.textContent = data.desc;
      if (elApplied) elApplied.textContent = data.applied;
  
      if (elPills && data.metrics) {
        elPills.innerHTML = '';
        data.metrics.forEach(m => {
          const span = document.createElement('span');
          span.className = 'qh-pill';
          span.textContent = m;
          elPills.appendChild(span);
        });
      }
    }
  
    // ─────────────────────────────────────────────
    // ORBIT & INTERACTION
    // ─────────────────────────────────────────────
    function setupOrbitControls() {
      viewport.addEventListener('mousedown', (e) => {
        isDragging = true;
        previousMousePos.x = e.clientX;
        previousMousePos.y = e.clientY;
      });
  
      window.addEventListener('mouseup', () => { isDragging = false; });
  
      viewport.addEventListener('mousemove', (e) => {
        const rect = viewport.getBoundingClientRect();
        mouseNorm.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseNorm.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  
        if (isDragging) {
          const dx = e.clientX - previousMousePos.x;
          const dy = e.clientY - previousMousePos.y;
  
          targetSpherical.theta -= dx * 0.007;
          targetSpherical.phi = Math.max(0.18, Math.min(Math.PI * 0.48, targetSpherical.phi - dy * 0.007));
  
          previousMousePos.x = e.clientX;
          previousMousePos.y = e.clientY;
        }
      });
  
      // Touch support
      viewport.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          isDragging = true;
          previousMousePos.x = e.touches[0].clientX;
          previousMousePos.y = e.touches[0].clientY;
        }
      }, { passive: true });
  
      window.addEventListener('touchend', () => { isDragging = false; });
  
      viewport.addEventListener('touchmove', (e) => {
        if (isDragging && e.touches.length === 1) {
          const dx = e.touches[0].clientX - previousMousePos.x;
          const dy = e.touches[0].clientY - previousMousePos.y;
  
          targetSpherical.theta -= dx * 0.009;
          targetSpherical.phi = Math.max(0.18, Math.min(Math.PI * 0.48, targetSpherical.phi - dy * 0.009));
  
          previousMousePos.x = e.touches[0].clientX;
          previousMousePos.y = e.touches[0].clientY;
        }
      }, { passive: true });
  
      // Wheel Zoom
      viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        targetSpherical.radius = Math.max(16, Math.min(52, targetSpherical.radius + e.deltaY * 0.035));
      }, { passive: false });
  
      // Raycast click on 3D elements
      viewport.addEventListener('click', () => {
        raycaster.setFromCamera(mouseNorm, camera);
        const intersects = raycaster.intersectObjects(interactiveObjects);
  
        if (intersects.length > 0) {
          const hit = intersects[0].object;
          if (hit.userData && typeof hit.userData.nodeIndex === 'number') {
            activeNodeIndex = hit.userData.nodeIndex;
  
            if (currentMode === 'framework') buildFrameworkConstellation();
            else if (currentMode === 'pipeline') buildPipelineStack();
            else if (currentMode === 'theorems') buildTheoremsGallery();
          }
        }
      });
    }
  
    function updateCameraPosition() {
      const x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      const y = spherical.radius * Math.cos(spherical.phi);
      const z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
  
      camera.position.set(x, y, z);
      camera.lookAt(lookTarget);
    }
  
    function setupDOMControls() {
      // Mode Switcher buttons
      const modeBtns = document.querySelectorAll('.qh-mode-btn');
      modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          modeBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentMode = btn.dataset.mode;
          activeNodeIndex = 0;
  
          if (currentMode === 'framework') {
            targetSpherical = { radius: 32, theta: Math.PI * 0.25, phi: Math.PI * 0.35 };
            buildFrameworkConstellation();
          } else if (currentMode === 'pipeline') {
            targetSpherical = { radius: 34, theta: Math.PI * 0.32, phi: Math.PI * 0.32 };
            buildPipelineStack();
          } else if (currentMode === 'theorems') {
            targetSpherical = { radius: 28, theta: 0, phi: Math.PI * 0.45 };
            buildTheoremsGallery();
          }
        });
      });
  
      // Reset View Button
      const resetBtn = document.getElementById('qh-btn-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (currentMode === 'framework') targetSpherical = { radius: 32, theta: Math.PI * 0.25, phi: Math.PI * 0.35 };
          else if (currentMode === 'pipeline') targetSpherical = { radius: 34, theta: Math.PI * 0.32, phi: Math.PI * 0.32 };
          else if (currentMode === 'theorems') targetSpherical = { radius: 28, theta: 0, phi: Math.PI * 0.45 };
        });
      }
  
      // Step Next / Prev Nodes
      const prevBtn = document.getElementById('qh-btn-prev');
      const nextBtn = document.getElementById('qh-btn-next');
  
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          activeNodeIndex = (activeNodeIndex - 1 + 4) % 4;
          rebuildActiveMode();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          activeNodeIndex = (activeNodeIndex + 1) % 4;
          rebuildActiveMode();
        });
      }
    }
  
    function rebuildActiveMode() {
      if (currentMode === 'framework') buildFrameworkConstellation();
      else if (currentMode === 'pipeline') buildPipelineStack();
      else if (currentMode === 'theorems') buildTheoremsGallery();
    }
  
    function onResize() {
      if (!viewport || !renderer || !camera) return;
      const W = viewport.clientWidth;
      const H = viewport.clientHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    }
  
    function setupVisibilityObserver() {
      const hub = document.getElementById('quant-hub');
      if (!('IntersectionObserver' in window) || !hub) return;
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isVisible = entry.isIntersecting;
          if (isVisible && !animId) animate();
        });
      }, { threshold: 0.05 });
  
      observer.observe(hub);
    }
  
    function animate() {
      if (!isVisible) {
        animId = null;
        return;
      }
  
      animId = requestAnimationFrame(animate);
  
      // Lerp spherical camera
      spherical.radius += (targetSpherical.radius - spherical.radius) * 0.08;
      spherical.theta += (targetSpherical.theta - spherical.theta) * 0.08;
      spherical.phi += (targetSpherical.phi - spherical.phi) * 0.08;
      updateCameraPosition();
  
      // Idle subtle rotation
      if (!isDragging && currentMode === 'framework') {
        targetSpherical.theta += 0.001;
      }
  
      renderer.render(scene, camera);
    }
  
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  })();
  