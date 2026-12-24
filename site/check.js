// The live certificate check: change what the producer declares and see whether the certificate may be issued.
const tick = '<path d="M4 10.500l4 4 8-9"/>', cross = '<path d="M5 5l10 10"/><path d="M15 5L5 15"/>';
const RULES = {
  grade: (v) => v === 'S355',
  carbon: (v) => num(v) <= 0.22 && num(v) > 0,
  tensile: (v) => num(v) >= 470 && num(v) <= 630,
};
const num = (v) => parseFloat(String(v).replace(',', '.'));
const field = (key, label, value, unit) => `<label><span class="sr">${label}</span><input data-in="${key}" type="text" inputmode="decimal" autocomplete="off" value="${value}">${unit}</label>`;
const row = (key, name, rule, control) => `<tr data-row="${key}"><th scope="row">${name}</th><td>${rule}</td><td>${control}</td><td><svg viewBox="0 0 20 20" role="img"></svg></td></tr>`;

export const check = `<div class="ui check" data-check><header><b>Material certificate check</b><span>EN 10025-2, steel plate</span></header>
<table><thead><tr><th scope="col">Property</th><th scope="col">Buyer needs</th><th scope="col">Producer declares</th><th scope="col"><span class="sr">Result</span></th></tr></thead><tbody>
${row('grade', 'Grade', 'S355', '<label><span class="sr">Declared grade</span><select data-in="grade"><option>S355</option><option>S235</option></select></label>')}
${row('carbon', 'Carbon', 'max 0.22 %', field('carbon', 'Declared carbon in percent', '0.18', '%'))}
${row('tensile', 'Tensile', '470 to 630 MPa', field('tensile', 'Declared tensile strength in megapascal', '520', 'MPa'))}
</tbody></table>
<footer aria-live="polite"><span>Certificate status</span><strong></strong></footer></div>`;

export function wireCheck(app, gsap, calm) {
  const box = app.querySelector('[data-check]'); if (!box) return () => {};
  const status = box.querySelector('strong'), state = {};
  const draw = (first) => {
    let all = true;
    for (const [key, rule] of Object.entries(RULES)) {
      const line = box.querySelector(`[data-row="${key}"]`), ok = rule(line.querySelector('[data-in]').value); all &&= ok;
      if (state[key] === ok) continue; state[key] = ok;
      const svg = line.querySelector('svg'); svg.innerHTML = ok ? tick : cross; svg.setAttribute('aria-label', ok ? 'Pass' : 'Fail'); line.classList.toggle('no', !ok);
      if (!first && !calm) gsap.from(svg.children, { drawSVG: '0%', duration: 0.35, stagger: 0.12, ease: 'power2.out' });
    }
    if (state.all === all) return; state.all = all;
    status.textContent = all ? 'Ready to issue' : 'Blocked before issue'; status.classList.toggle('no', !all);
    if (!first && !calm) all ? gsap.fromTo(status, { scale: 0.86 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1,.5)' }) : gsap.fromTo(status, { x: -9 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.2,.25)' });
  };
  const change = () => draw(false); draw(true); box.addEventListener('input', change);
  return () => box.removeEventListener('input', change);
}
