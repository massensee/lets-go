/* ---------- animations (GSAP, gratuit : gsap.com/standard-license) ----------
 Seulement en réponse à un geste ou à un résultat. Sans GSAP, ou si le téléphone demande moins d'animations, tout marche pareil. */
const ANI = !!window.gsap && !matchMedia('(prefers-reduced-motion:reduce)').matches;
if (ANI && window.Flip) gsap.registerPlugin(Flip);
// l'affiche touchée grandit et devient l'en-tête de la séance
function ouvrir(aff, suite) {
  if (!ANI || !window.Flip || !aff) return suite();
  aff.dataset.flipId = 'aff';
  const e = Flip.getState(aff);
  suite();
  delete aff.dataset.flipId;
  const t = document.querySelector('#edit .tete');
  if (!t) return;
  scrollTo(0, 0);
  Flip.from(e, { targets: t, duration: 0.5, ease: 'power3.out', scale: false, clearProps: 'all' });
  gsap.from('#edit .corps', { opacity: 0, y: 24, duration: 0.4, delay: 0.16, ease: 'power2.out', clearProps: 'all' });
}
// le compteur marque le coup à chaque répétition
const tape = (el) => ANI && gsap.fromTo(el, { scale: 1.16 }, { scale: 1, duration: 0.34, ease: 'back.out(2.4)', overwrite: true }); // prettier-ignore
// les chiffres montent jusqu'au résultat
function compte(l) {
  if (!ANI) return;
  l.forEach((el, i) => {
    const o = { v: 0 },
      n = +el.textContent;
    el.textContent = 0;
    gsap.to(o, { v: n, duration: 1.1, delay: 0.25 + i * 0.12, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)), onComplete: () => (el.textContent = n) }); // prettier-ignore
  });
}
