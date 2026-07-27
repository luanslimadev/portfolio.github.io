/* ============================================
   Luan Lima — Portfolio Interactions
   ============================================ */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Custom Cursor ---------- */
  const cursor = document.getElementById("cursor");
  const cursorDot = document.getElementById("cursorDot");

  if (!isTouch && cursor && cursorDot && !prefersReducedMotion) {
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let cx = mx;
    let cy = my;

    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    const tickCursor = () => {
      cx += (mx - cx) * 0.15;
      cy += (my - cy) * 0.15;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(tickCursor);
    };
    tickCursor();

    const hoverTargets = "a, button, .project-card, .stack-pill, .about__chip, .social-btn, input, textarea, .nav__toggle";
    document.querySelectorAll(hoverTargets).forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });

    document.addEventListener("mouseleave", () => {
      cursor.style.opacity = "0";
      cursorDot.style.opacity = "0";
    });
    document.addEventListener("mouseenter", () => {
      cursor.style.opacity = "1";
      cursorDot.style.opacity = "1";
    });
  }

  /* ---------- Nav ---------- */
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  const onScrollNav = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  const closeMobile = () => {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobile);
    });
  }

  /* ---------- Smooth anchor offset for fixed nav ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 72;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
      closeMobile();
    });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Skill bars ---------- */
  const skillGroups = document.querySelectorAll(".skill-group");

  const animateSkills = (group) => {
    group.querySelectorAll(".skill-item").forEach((item, i) => {
      setTimeout(() => item.classList.add("is-animated"), i * 80);
    });
  };

  if (prefersReducedMotion) {
    skillGroups.forEach((g) => {
      g.classList.add("is-visible");
      animateSkills(g);
    });
  } else if ("IntersectionObserver" in window) {
    const skillObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            animateSkills(entry.target);
            skillObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    skillGroups.forEach((g) => skillObs.observe(g));
  }

  /* ---------- Counter animation ---------- */
  const counters = document.querySelectorAll("[data-count]");

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute("data-count") || "0", 10);
    if (prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const countObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            countObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => countObs.observe(c));
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- 3D Tilt cards ---------- */
  const tiltCards = document.querySelectorAll("[data-tilt]");

  if (!isTouch && !prefersReducedMotion) {
    tiltCards.forEach((card) => {
      const inner = card.querySelector(".project-card__inner");
      if (!inner) return;

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const midX = rect.width / 2;
        const midY = rect.height / 2;
        const rotateY = ((x - midX) / midX) * 7;
        const rotateX = ((midY - y) / midY) * 7;
        inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0)`;
      });

      card.addEventListener("mouseleave", () => {
        inner.style.transform = "rotateX(0) rotateY(0) translateZ(0)";
        inner.style.transition = "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)";
        setTimeout(() => {
          inner.style.transition = "border-color 0.4s, background 0.4s, box-shadow 0.4s cubic-bezier(0.22, 1, 0.36, 1), transform 0.15s linear";
        }, 500);
      });
    });
  }

  /* ---------- Parallax orbs ---------- */
  const orbs = document.querySelectorAll(".gradient-orb");

  if (!prefersReducedMotion && orbs.length) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const sy = window.scrollY;
          orbs.forEach((orb, i) => {
            const speed = 0.04 + i * 0.025;
            orb.style.transform = `translate3d(0, ${sy * speed}px, 0)`;
          });
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fields = ["name", "email", "subject", "message"];
      let valid = true;

      fields.forEach((id) => {
        const input = form.querySelector(`#${id}`);
        if (!input) return;
        const empty = !input.value.trim();
        const badEmail = id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        if (empty || badEmail) {
          input.classList.add("is-invalid");
          valid = false;
        } else {
          input.classList.remove("is-invalid");
        }
      });

      if (!formStatus) return;

      if (!valid) {
        formStatus.textContent = "Preencha todos os campos corretamente.";
        formStatus.className = "form-status is-error";
        return;
      }

      formStatus.textContent = "Mensagem enviada com sucesso. Retorno em breve.";
      formStatus.className = "form-status is-success";
      form.reset();

      setTimeout(() => {
        formStatus.textContent = "";
        formStatus.className = "form-status";
      }, 4000);
    });

    form.querySelectorAll("input, textarea").forEach((input) => {
      input.addEventListener("input", () => input.classList.remove("is-invalid"));
    });
  }

  /* ---------- Three.js Hero Scene ---------- */
  const canvas = document.getElementById("heroCanvas");

  if (canvas && typeof THREE !== "undefined" && !prefersReducedMotion) {
    initHeroScene(canvas);
  } else if (canvas) {
    canvas.style.display = "none";
  }

  function initHeroScene(canvasEl) {
    const container = canvasEl.parentElement;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 6.5;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const group = new THREE.Group();
    scene.add(group);

    // Torus knot — main form
    const torusGeo = new THREE.TorusKnotGeometry(1.15, 0.32, 180, 28);
    const torusMat = new THREE.MeshStandardMaterial({
      color: 0x6b8cff,
      metalness: 0.75,
      roughness: 0.28,
      emissive: 0x1a1a3a,
      emissiveIntensity: 0.25,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    group.add(torus);

    // Wireframe overlay
    const wireGeo = new THREE.TorusKnotGeometry(1.15, 0.32, 100, 16);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x9b7bff,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    wire.scale.setScalar(1.02);
    group.add(wire);

    // Outer ring
    const ringGeo = new THREE.TorusGeometry(2.1, 0.008, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6b8cff,
      transparent: true,
      opacity: 0.35,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.4;
    group.add(ring);

    const ring2 = ring.clone();
    ring2.rotation.x = Math.PI / 1.6;
    ring2.rotation.y = 0.5;
    ring2.material = ringMat.clone();
    ring2.material.color.set(0x9b7bff);
    ring2.material.opacity = 0.2;
    group.add(ring2);

    // Floating particles
    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const r = 2.2 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = Math.random();
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const particlesMat = new THREE.PointsMaterial({
      color: 0xa8b8ff,
      size: 0.035,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    group.add(particles);

    // Icosahedron accents
    const icoGeo = new THREE.IcosahedronGeometry(0.18, 0);
    const icoMat = new THREE.MeshStandardMaterial({
      color: 0x9b7bff,
      metalness: 0.8,
      roughness: 0.2,
      emissive: 0x3a2a6a,
      emissiveIntensity: 0.4,
    });

    const icos = [];
    const icoPositions = [
      [2.4, 0.8, 0.5],
      [-2.2, -0.6, 0.8],
      [0.5, 2.0, -0.6],
      [-1.2, 1.5, 1.2],
      [1.8, -1.4, -0.4],
    ];

    icoPositions.forEach((pos, i) => {
      const ico = new THREE.Mesh(icoGeo, icoMat.clone());
      ico.position.set(pos[0], pos[1], pos[2]);
      ico.scale.setScalar(0.6 + (i % 3) * 0.25);
      group.add(ico);
      icos.push({ mesh: ico, base: [...pos], speed: 0.4 + i * 0.15, phase: i * 1.2 });
    });

    // Lights
    const ambient = new THREE.AmbientLight(0x404060, 0.6);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x6b8cff, 1.4);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9b7bff, 0.8);
    fillLight.position.set(-3, -2, 3);
    scene.add(fillLight);

    const pointLight = new THREE.PointLight(0x6b8cff, 1.2, 12);
    pointLight.position.set(0, 0, 3);
    scene.add(pointLight);

    // Mouse interaction
    let targetRotX = 0.2;
    let targetRotY = 0.3;
    let currentRotX = 0.2;
    let currentRotY = 0.3;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRotY = x * 0.45;
      targetRotX = y * 0.3;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Resize
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    resize();
    window.addEventListener("resize", resize);

    // Visibility pause
    let visible = true;
    const visObs = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    visObs.observe(container);

    // Animate
    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      if (!visible) return;

      const t = clock.getElapsedTime();

      currentRotX += (targetRotX - currentRotX) * 0.05;
      currentRotY += (targetRotY - currentRotY) * 0.05;

      group.rotation.x = currentRotX + Math.sin(t * 0.15) * 0.05;
      group.rotation.y = currentRotY + t * 0.12;

      torus.rotation.x = t * 0.2;
      torus.rotation.y = t * 0.15;
      wire.rotation.copy(torus.rotation);

      ring.rotation.z = t * 0.1;
      ring2.rotation.z = -t * 0.08;

      particles.rotation.y = t * 0.05;
      particles.rotation.x = Math.sin(t * 0.1) * 0.1;

      icos.forEach((item) => {
        item.mesh.position.x = item.base[0] + Math.sin(t * item.speed + item.phase) * 0.15;
        item.mesh.position.y = item.base[1] + Math.cos(t * item.speed * 0.8 + item.phase) * 0.2;
        item.mesh.rotation.x = t * 0.5 + item.phase;
        item.mesh.rotation.y = t * 0.3;
      });

      pointLight.intensity = 1.0 + Math.sin(t * 1.5) * 0.25;

      renderer.render(scene, camera);
    };

    animate();

    // Hero content entrance
    requestAnimationFrame(() => {
      document.querySelectorAll(".hero .reveal").forEach((el) => {
        el.classList.add("is-visible");
      });
    });
  }

  // Fallback hero reveal without Three.js delay
  if (prefersReducedMotion || typeof THREE === "undefined") {
    document.querySelectorAll(".hero .reveal").forEach((el) => {
      el.classList.add("is-visible");
    });
  }
})();
