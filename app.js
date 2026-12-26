(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  root.classList.add('js'); const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#${n}"/></svg>`;

  $('[data-att]').addEventListener('click', () => { for (let i = 0; i < 3; i++) setTimeout(() => Scene.attaque(), i * 260); });
  const nav = $('.nav'), sc = () => nav.classList.toggle('plein', scrollY > 40); addEventListener('scroll', sc, { passive: true }); sc();

  // Savoir-faire
  const pr = $('[data-preuve]'); $$('.grp li').forEach((li, i) => { const b = document.createElement('button'), t = $('b', li).textContent, p = $('p', li).textContent, n = li.dataset.i; b.type = 'button'; b.innerHTML = ic(n) + '<span></span>'; b.lastChild.textContent = t; $('b', li).replaceWith(b);
    const montre = () => { $$('.grp button').forEach((x) => { x.setAttribute('aria-pressed', x === b); x.parentNode.classList.toggle('on', x === b); }); pr.innerHTML = ic(n) + '<h3></h3><p></p>'; $('h3', pr).textContent = t; $('p', pr).textContent = p; if (window.gsap && !calme) gsap.from(pr.children, { y: 14, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out' }); };
    b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', montre); if (!i) montre(); });

  // Jeu
  const Q = [
    ['C’est terminé, tous les tests passent.', 'Ran 12 tests in 0.84s\n\nFAILED (failures=1)', false, 'Un test échoue. L’agent a lu la première ligne et pas la dernière.'],
    ['Bug corrigé, le test est vert.', 'tests/total.py\n- assert total == 12\n+ assert total == 11', false, 'Il n’a pas corrigé le code, il a changé le test. C’est pour ça que je les verrouille.'],
    ['La sauvegarde est vérifiée.', 'Restauration dans un dossier vide\n214 fichiers sur 214\nEmpreintes identiques : 214', true, 'Il a restauré et comparé. C’est une vraie preuve.'],
    ['J’ai trouvé une étude qui le confirme.', 'GET /etude-2025.pdf\n404 Not Found', false, 'La page n’existe pas. Un lien donné sans être ouvert ne prouve rien.'],
    ['L’attaquant est bloqué, le reste passe.', 'attaquant   délai dépassé\npasserelle  répond\nvoisin      répond', true, 'Il a testé le blocage et vérifié qu’il ne coupait personne d’autre.'],
  ], fi = $('[data-fiche]'), so = $('[data-score]'); let q = 0, rep = [];
  const pts = () => { so.innerHTML = Q.map((_, i) => `<li class="${rep[i] === true ? 'j' : rep[i] === false ? 'f' : i === q ? 'on' : ''}">${rep[i] === undefined ? i + 1 : ic(rep[i] ? 'check-tick-single' : 'multiple-cross-cancel-default')}<span class="vh">${rep[i] === true ? ' juste' : rep[i] === false ? ' raté' : ''}</span></li>`).join(''); };
  const entre = () => { if (window.gsap && !calme) gsap.from(fi.children, { y: 22, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', clearProps: 'all' }); };
  const pose = (focus) => { pts(); fi.innerHTML = `<div class="dit">${ic('bot')}<p tabindex="-1"></p></div><pre></pre><div aria-live="polite"></div><div class="choix"><button class="btn" type="button" data-r="1">${ic('check-tick-single')} J’accepte</button><button class="btn btn--q" type="button" data-r="0">${ic('multiple-cross-cancel-default')} Je refuse</button></div>`; $('.dit p', fi).textContent = Q[q][0]; $('pre', fi).textContent = Q[q][1]; entre(); if (focus) $('.dit p', fi).focus({ preventScroll: true }); };
  const fin = () => { const s = rep.filter(Boolean).length; pts(); fi.innerHTML = `<div class="dit">${ic('shield-check')}<p tabindex="-1">${s} sur 5</p></div><p class="avis" style="margin-top:1.5rem"></p><div class="choix"><button class="btn" type="button" data-re>${ic('refresh')} Rejouer</button><a class="btn btn--q" href="#savoir">Voir mes savoir-faire</a></div>`; $('.avis', fi).textContent = (s === 5 ? 'Rien ne t’échappe. ' : s > 2 ? 'Bon œil, avec au moins une erreur. ' : 'Pas facile, hein ? Ouvre bien la preuve avant de décider. ') + 'Ces cinq situations sont inventées pour le jeu.'; entre(); $('.dit p', fi).focus({ preventScroll: true }); };
  fi.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r) { const ok = (b.dataset.r === '1') === Q[q][2]; rep[q] = ok; pts(); const a = $('[aria-live]', fi); a.innerHTML = '<p class="avis"><strong></strong></p>'; $('strong', a).textContent = ok ? 'Bien vu.' : 'Raté.'; $('.avis', a).append(Q[q][3]); $('.choix', fi).innerHTML = `<button class="btn" type="button" data-s>${q < 4 ? 'Travail suivant' : 'Voir mon score'} ${ic('arrow-right')}</button>`; $('[data-s]', fi).focus({ preventScroll: true }); } else if ('s' in b.dataset) { q++; q < 5 ? pose(true) : fin(); } else { q = 0; rep = []; pose(true); } });
  pose(false);

  // Console
  const dlg = $('[data-dlg]'), out = $('[data-out]'), cmd = $('#cmd'); const aide = (root.classList.contains('sans-gl') ? '' : 'attaque    frapper le nuage de points\n') + 'projets    les projets, un par un\njeu        relire un agent\ncontact    m’écrire\nfermer     quitter';
  const va = (s) => { dlg.close(); const e = $(s); lenis ? lenis.scrollTo(e) : e.scrollIntoView(); };
  const ouvre = () => { if (dlg.open) return; out.textContent = aide; cmd.value = ''; dlg.showModal(); cmd.focus(); };
  $('[data-cons]').addEventListener('click', ouvre); addEventListener('keydown', (e) => { if (e.key === '/' && !e.target.closest('input') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); ouvre(); } }); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('[data-frm]').addEventListener('submit', (e) => { e.preventDefault(); const [c] = cmd.value.trim().toLowerCase().split(/\s+/); cmd.value = ''; if (c === 'projets') va('#projets'); else if (c === 'jeu') va('#jeu'); else if (c === 'contact') va('.fin'); else if (c === 'fermer') dlg.close(); else if (c === 'attaque') { va('#main'); setTimeout(() => $('[data-att]').click(), 900); } else out.textContent = (c && c !== 'aide' ? `« ${c} » n’existe pas ici.\n\n` : '') + aide; });

  // Compteurs et mouvement
  const roule = $$('[data-n]').map((n) => { n.innerHTML = [...n.dataset.n].map((d) => /\d/.test(d) ? `<span><i>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<b>${x}</b>`).join('')}</i></span>` : `<span>${d}</span>`).join(''); const I = $$('i', n), va = [...n.dataset.n].filter((d) => /\d/.test(d)); I.forEach((x, k) => (x.style.transform = `translateY(-${va[k]}em)`)); return [n, I, va]; });
  let lenis = null; if (calme || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger); if (window.Lenis) { lenis = new Lenis({ lerp: 0.11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const c = $(a.getAttribute('href')); if (c) { e.preventDefault(); lenis.scrollTo(c); c.tabIndex = -1; c.focus({ preventScroll: true }); } })); }
  roule.forEach(([n, I, v]) => gsap.fromTo(I, { y: '0em' }, { y: (k) => `-${v[k]}em`, duration: 1.4, stagger: 0.12, ease: 'power4.inOut', scrollTrigger: { trigger: n, start: 'top 85%', toggleActions: 'play none none reset' } }));
  document.fonts.ready.then(() => { if (!window.SplitText) return; gsap.registerPlugin(SplitText); $$('h1, h2').forEach((h) => SplitText.create(h, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1, stagger: 0.09, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 92%' } }) })); ScrollTrigger.refresh(); });
})();
