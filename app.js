(() => {
  'use strict';
  // ====== SET YOUR EMAIL HERE (contact form opens the visitor's email app) ======
  const CONTACT_EMAIL = 'vinaykkumar546@gmail.com';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  $('#year').textContent = new Date().getFullYear();

  // ====== Loader + entrance ======
  const loader = $('#loader'), bar = $('.loader-bar i');
  let started = false;
  function start() {
    if (started) return; started = true;
    const done = () => { loader.remove(); intro(); };
    if (reduce || !hasGSAP) { loader.style.display = 'none'; intro(); return; }
    gsap.to(loader, { opacity: 0, duration: .6, onComplete: done });
  }
  if (!reduce && hasGSAP) gsap.to(bar, { width: '100%', duration: 1.1, ease: 'power2.inOut' });
  addEventListener('load', () => setTimeout(start, reduce ? 0 : 1100));
  setTimeout(start, 3500); // safety

  function intro() {
    if (!hasGSAP || reduce) { $$('.reveal,.hero .line').forEach(e => e.style.opacity = 1); return; }
    gsap.registerPlugin(ScrollTrigger);
    gsap.fromTo('.hero .line', { y: 60, opacity: 0, rotateX: -50 }, { y: 0, opacity: 1, rotateX: 0, duration: 1, stagger: .15, ease: 'power4.out' });
    gsap.fromTo('.hero-hello,.hero-sub,.hero-buttons', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .15, delay: .35, ease: 'power3.out' });
    $$('.reveal').forEach(el => gsap.fromTo(el, { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
    // parallax on about image
    gsap.to('.about-image img', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '#about', scrub: true } });
  }

  // ====== Nav ======
  const nav = $('nav'), menuBtn = $('.menu-btn'), links = $('.nav-links'), prog = $('.progress');
  menuBtn.addEventListener('click', () => {
    const o = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', o);
    menuBtn.firstElementChild.className = o ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); menuBtn.firstElementChild.className = 'fa-solid fa-bars'; }));
  const secs = $$('main section[id]'), navA = $$('a', links);
  let scrollY_ = 0;
  function onScroll() {
    scrollY_ = scrollY;
    nav.classList.toggle('scrolled', scrollY_ > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? scrollY_ / max : 0})`;
    let cur = secs[0].id;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id; });
    navA.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ====== Cursor glow, 3D tilt, magnetic buttons ======
  if (!coarse && !reduce) {
    const glow = $('.cursor-glow');
    addEventListener('pointermove', e => { glow.style.opacity = 1; glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transition = 'border-color .3s,box-shadow .3s';
        el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(8px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .3s'; el.style.transform = ''; });
    });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; b.style.transform = ''; });
      b.addEventListener('pointerenter', () => { b.style.transition = 'box-shadow .3s'; });
    });
  }

  // ====== Contact form (opens visitor's email app) ======
  const form = $('#contact-form'), status = $('.form-status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('.form-group', form).forEach(g => {
      const f = $('input,textarea', g), bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      g.classList.toggle('err', bad); if (bad) ok = false;
    });
    if (!ok) { status.style.color = '#ff6b81'; status.textContent = 'Fill in your name, a valid email and a message.'; return; }
    const d = new FormData(form);
    const body = `${d.get('message')}\n\n— ${d.get('name')} (${d.get('email')})`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Portfolio message from ' + d.get('name'))}&body=${encodeURIComponent(body)}`;
    status.style.color = ''; status.textContent = 'Opening your email app…'; form.reset();
  });

  // ====== Three.js background ======
  const canvas = $('#bg');
  if (typeof THREE === 'undefined') return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, alpha: true, powerPreference: 'low-power' }); } catch (_) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, .1, 100); cam.position.z = 9;
  scene.add(new THREE.AmbientLight(0x8890ff, .5));
  const l1 = new THREE.PointLight(0x7c6cff, 2.2, 40); l1.position.set(6, 5, 6); scene.add(l1);
  const l2 = new THREE.PointLight(0x00d4ff, 2, 40); l2.position.set(-6, -4, 5); scene.add(l2);

  const hero = new THREE.Group(); scene.add(hero);
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.6, .45, coarse ? 120 : 220, coarse ? 16 : 28),
    new THREE.MeshStandardMaterial({ color: 0x5a4bff, metalness: .85, roughness: .22, emissive: 0x1a1260, emissiveIntensity: .6 }));
  const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(2.9, 1), new THREE.MeshBasicMaterial({ color: 0x00d4ff, wireframe: true, transparent: true, opacity: .18 }));
  hero.add(knot, cage); hero.position.set(0, 0, -1);
  const shapes = [];
  [[new THREE.OctahedronGeometry(.5), 0x00d4ff], [new THREE.IcosahedronGeometry(.45), 0x7c6cff], [new THREE.TorusGeometry(.4, .14, 12, 32), 0x00bfff], [new THREE.OctahedronGeometry(.35), 0xa89cff], [new THREE.IcosahedronGeometry(.3), 0x00d4ff]].forEach(([g, c], i) => {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, metalness: .7, roughness: .25, flatShading: true }));
    const a = i / 5 * Math.PI * 2; m.position.set(Math.cos(a) * 5, (Math.random() - .5) * 5, Math.sin(a) * 2 - 2);
    m.userData = { s: .3 + Math.random() * .4, o: Math.random() * 6 }; scene.add(m); shapes.push(m);
  });
  const N = coarse ? 350 : 800, pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) pos[i] = (Math.random() - .5) * 40;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x9a91ff, size: .06, transparent: true, opacity: .7 })); scene.add(pts);

  function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); hero.position.x = innerWidth > 900 ? 3.4 : 0; hero.scale.setScalar(innerWidth > 900 ? 1 : .7); }
  addEventListener('resize', resize); resize();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; }, { passive: true });
  let visible = true; document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) loop(); });
  const clock = new THREE.Clock();
  function loop() {
    if (!visible) return; requestAnimationFrame(loop);
    const t = clock.getElapsedTime(), k = reduce ? 0 : 1;
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    knot.rotation.x = t * .25 * k + mouse.y * 1.2 + scrollY_ * .0015; knot.rotation.y = t * .35 * k + mouse.x * 1.6;
    cage.rotation.y = -t * .12 * k; cage.rotation.x = t * .08 * k;
    hero.position.y = Math.sin(t) * .15 * k - scrollY_ * .002;
    shapes.forEach(m => { const u = m.userData; m.rotation.x += .006 * u.s * k; m.rotation.y += .008 * u.s * k; m.position.y += Math.sin(t * u.s + u.o) * .003 * k; });
    pts.rotation.y = t * .015 * k + scrollY_ * .0004;
    cam.position.x = mouse.x * 1.2; cam.position.y = -mouse.y * .8 - scrollY_ * .0006; cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
  }
  loop();
  if (reduce) renderer.render(scene, cam);
})();
