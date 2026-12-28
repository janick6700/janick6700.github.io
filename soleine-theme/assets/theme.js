// Avond naar ochtend: scrollen verschuift de klok, de foto en de achtergrond.
const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const minuten = (tijd) => { const [u, m] = tijd.split(':').map(Number); return u * 60 + (m || 0); };

function startNacht(sectie) {
  const klok = sectie.querySelector('.klok');
  const van = minuten(sectie.dataset.van);
  const duur = (minuten(sectie.dataset.tot) - van + 1440) % 1440;
  if (rustig || !(duur > 0)) return;
  sectie.classList.add('loopt');
  let bezig = false;
  const teken = () => {
    bezig = false;
    const vak = sectie.getBoundingClientRect();
    if (!vak.height) return;
    const ruw = -vak.top / (vak.height - innerHeight);
    const p = Math.min(1, Math.max(0, (ruw - 0.1) / 0.75));
    const t = (van + Math.round((duur * p) / 5) * 5) % 1440;
    sectie.style.setProperty('--p', p.toFixed(4));
    klok.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  };
  const vraag = () => { if (!bezig) { bezig = true; requestAnimationFrame(teken); } };
  addEventListener('scroll', vraag, { passive: true });
  addEventListener('resize', vraag);
  teken();
}

// Productpagina: gekozen maat bepaalt prijs, voorraad en foto.
function startProduct(sectie) {
  const lees = (naam) => JSON.parse(sectie.querySelector(`[data-${naam}]`).textContent);
  const varianten = lees('varianten');
  const woorden = lees('woorden');
  const form = sectie.querySelector('#koop-formulier');
  const knop = form.querySelector('[name=add]');
  const balk = sectie.querySelector('[data-koopbalk]');
  const groepen = [...form.querySelectorAll('fieldset')];
  const keuze = () => groepen.map((g) => g.querySelector('input:checked')?.value);

  const werkBij = () => {
    const gekozen = keuze();
    const variant = varianten.find((v) => v.options.every((o, i) => o === gekozen[i]));
    groepen.forEach((groep, i) => groep.querySelectorAll('input').forEach((input) => {
      const kan = varianten.some((v) => v.available && v.options.every((o, j) => o === (j === i ? input.value : gekozen[j])));
      input.nextElementSibling.classList.toggle('op', !kan);
    }));
    return variant;
  };
  if (groepen.length) {
    werkBij();
    form.addEventListener('change', (e) => {
      if (e.target.type !== 'radio') return;
      const variant = werkBij();
      const kan = Boolean(variant?.available);
      knop.disabled = kan === false;
      balk.querySelector('button').disabled = !kan;
      knop.textContent = kan ? woorden.add : variant ? woorden.sold_out : woorden.unavailable;
      if (!variant) return;
      form.querySelector('input[name=id]').value = variant.id;
      sectie.querySelectorAll('[data-prijs]').forEach((el) => { el.innerHTML = variant.prijs; });
      const foto = variant.media && sectie.querySelector(`[data-media="${variant.media}"]`);
      if (foto) foto.parentElement.scrollTo({ left: foto.offsetLeft, behavior: rustig ? 'auto' : 'smooth' });
      const url = new URL(location.href);
      url.searchParams.set('variant', variant.id);
      try { history.replaceState({}, '', url); } catch { /* voorbeeldweergave */ }
    });
  }
  // De ondermarge telt alles onder het scherm als zichtbaar, dus de balk komt pas als de knop bovenaan voorbij is.
  new IntersectionObserver(([knopInBeeld]) => {
    balk.hidden = knopInBeeld.isIntersecting;
  }, { root: document, rootMargin: '-80px 0px 100000px 0px' }).observe(knop);
}

const start = (doel) => {
  doel.querySelectorAll('[data-nacht]').forEach(startNacht);
  doel.querySelectorAll('[data-product]').forEach(startProduct);
};
start(document);
document.addEventListener('shopify:section:load', (e) => start(e.target));

// Menu sluiten met Escape of een klik ernaast.
const menu = document.querySelector('.kop-menu');
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.open) { menu.open = false; menu.querySelector('summary').focus(); } });
addEventListener('click', (e) => { if (menu?.open && (!menu.contains(e.target) || e.target.closest('nav a'))) menu.open = false; });
