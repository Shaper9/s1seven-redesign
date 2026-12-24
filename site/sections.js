import { logo } from './logo.js';
import { check } from './check.js';
// Everything below the 3D stage: customers, product screens, roles, quotes, systems, closing call and footer.
export const LOGOS = [['thyssenkrupp', 'thyssenkrupp', 132], ['arcelormittal', 'ArcelorMittal', 104], ['basf', 'BASF', 92], ['amag', 'AMAG Austria Metall', 104], ['hkm', 'HKM', 104], ['metinvest', 'Metinvest', 138], ['interfer', 'Interfer Global Steel Trading', 126], ['koenigstahl', 'Königstahl', 144], ['haslinger', 'Haslinger Stahlbau', 124], ['stahlo', 'Stahlo', 92]];
export const DEMO = 'https://www.s1seven.com/contact', FREE = 'https://www.s1seven.com/solutions';
const tick = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const rule = `<div class="ui"><header><b>Structural plate, S355J2</b><span>Version 4</span></header>
${[['Yield strength', 'at least', '355 MPa', 'up to 16 mm'], ['Yield strength', 'at least', '345 MPa', '16 to 40 mm'], ['Impact energy', 'at least', '27 J', 'at −20 °C']].map(([a, b, c, d]) => `<div class="rule"><em>${a}</em><span>${b}</span><strong>${c}</strong><span>${d}</span></div>`).join('')}
<footer><span>Based on EN 10025-2, with the buyer’s changes</span><span>Used by 3 suppliers</span></footer></div>`;
const signed = `<div class="ui"><header><b>Signature</b><i class="ok">${tick}Valid</i></header>
${[['Issued by', 'Müller Stahlwerke'], ['Content', 'Not changed'], ['Signed', '12 Apr 2026']].map(([a, b]) => `<div class="row"><span>${a}</span><em>${b}</em></div>`).join('')}</div>`;
const json = `<pre class="ui json" aria-label="Example certificate data">{
  "heat": <b>"MC-4921"</b>,
  "grade": <b>"S355J2"</b>,
  "carbon": <b>0.16</b>,
  "tensile": <b>548</b>
}</pre>`;

export const logoLoop = `<section class="f-logos" aria-label="Customers"><h2>Trusted by industry leaders</h2><div><ul>${[...LOGOS, ...LOGOS].map(([f, n, w], i) => `<li${i >= LOGOS.length ? ' aria-hidden="true"' : ''}><img src="logos/${f}.png" alt="${i < LOGOS.length ? n : ''}" style="width:${Math.round(w * 1.15)}px"></li>`).join('')}</ul></div></section>`;
export const quotes = `<section class="quotes"><div class="wrap">
<figure data-rise><blockquote>“To share reduced carbon footprints and recycled content, we need the digital verification layer provided by S1Seven rather than just exchanging PDF or Excel files.”</blockquote><figcaption><b>Andreas Wollny</b>Senior Manager Digitalization, BASF</figcaption></figure>
<div><figure data-rise><blockquote>“S1Seven provides the tamper-proof transparency that has become an indispensable asset for trust in global supply chains.”</blockquote><figcaption><b>Oliver Sonst</b>CEO, Stahlo Stahlservice</figcaption></figure>
<figure data-rise><blockquote>“S1Seven provides the most efficient way to ensure compliance and streamline operations where confidently verifying and communicating traceability is essential.”</blockquote><figcaption><b>Jason Zimmermann</b>CEO, Zimmfor Management Services</figcaption></figure>
<figure data-rise><blockquote>“S1Seven serves as the backbone for due diligence and risk assessments, ensuring effortless traceability while fitting smoothly into existing systems.”</blockquote><figcaption><b>Ilkka Lipasti</b>Group Vice President, Business Transformation, ABB</figcaption></figure>
<figure data-rise><blockquote>“S1Seven represents a massive improvement in process efficiency and a major step forward for both auditors and audited parties.”</blockquote><figcaption><b>Bernhard Schatz</b>Director, PwC Austria</figcaption></figure>
<figure data-rise><blockquote>“Reliable and verifiable material data is a necessity, and S1Seven sets the new standard for compliance risk management and supply chain transparency.”</blockquote><figcaption><b>Katja Räuber</b>COO, Deutsche Telekom IT</figcaption></figure>
<figure data-rise><blockquote>“Steel stands for sustainability in construction. S1Seven creates the trust and transparency required to prove it.”</blockquote><figcaption><b>Gregor Machura</b>General Manager, Deutscher Stahlbauverband</figcaption></figure></div>
</div></section>`;
export const industries = `<section class="wrap industries" id="industries"><h2 class="h" data-rise>Built for your industry</h2>
<div class="ind" data-rise>${[['metals', 'Metals', 'Steel, aluminium and alloys'], ['forestry', 'Forestry', 'Timber and wood products'], ['chemical', 'Chemical', 'Industrial chemicals'], ['other', 'Other', 'Further industries on request']].map(([f, a, b]) => `<article><img src="photos/${f}.jpg" alt="" loading="lazy"><h3>${a}</h3><p>${b}</p></article>`).join('')}</div></section>`;
const side = (id, title, text, items, story) => `<section class="wrap roles" id="${id}"><div><h2 class="h" data-rise>${title}</h2><p class="sub" data-rise>${text}</p></div>
<div>${items.map(([a, b]) => `<article data-rise><h3>${a}</h3><p>${b}</p></article>`).join('')}<p class="story" data-rise>${story}</p></div></section>`;
export const foot = `<footer class="foot"><div class="wrap"><span class="mark">${logo()}</span><nav aria-label="Footer">${[['User manual', 'https://manual.s1seven.com/'], ['Developers', 'https://developers.s1seven.com/'], ['Support', 'https://s1seven.zammad.com/'], ['About', 'https://www.s1seven.com/about'], ['Blog', 'https://www.s1seven.com/blog'], ['LinkedIn', 'https://www.linkedin.com/company/s1seven/'], ['Imprint', 'https://www.s1seven.com/imprint'], ['Privacy', 'https://www.s1seven.com/privacy'], ['Terms', 'https://www.s1seven.com/terms']].map(([a, b]) => `<a href="${b}">${a}</a>`).join('')}</nav><span>© 2026 S1Seven GmbH</span></div></footer>`;

export const systems = `<section class="wrap systems"><h2 class="h" data-rise>Integrates with your existing systems</h2>
<ul data-rise><li><b>JSON</b><span>Universal data format</span></li><li><b>API</b><a href="https://developers.s1seven.com/">Developers guide</a></li><li><b>ERP and MES</b><span>Add-ons</span></li><li><b>SAP</b><a href="https://store.sap.com/dcp/en/product/display-2001016804_live_v1/s1seven-digital-material-passport">On the SAP Store</a></li><li><b>ISO 27001</b><span>Certified by TÜV SÜD</span></li></ul></section>`;

export const sections = (d) => `
<section class="wrap logos" aria-label="Customers"><h2>Trusted by industry leaders</h2><ul>${LOGOS.map(([f, n, w]) => `<li><img src="logos/${f}.png" alt="${n}" style="width:${w}px" loading="lazy"></li>`).join('')}</ul></section>

<section class="wrap product" id="product">
<h2 class="h" data-rise>Checked before it is issued</h2>
<p class="sub" data-rise>Requirements are set once and checked on every certificate, so an error is caught before it reaches the customer.</p>
<div class="bento">
<article class="a" data-rise><div class="tile t1">${check}</div><h3>Try it: change what the producer declares and watch the check react</h3></article>
<article class="b" data-rise><div class="tile t2">${rule}</div><h3>Requirements become rules, built in the Schema Builder</h3></article>
<article data-rise><div class="tile t3">${signed}</div><h3>Signed, so anyone can verify it in seconds</h3></article>
<article data-rise><div class="tile t4">${json}</div><h3>Plain JSON for your systems, with no lock-in</h3></article>
</div><p class="note">Example data.</p>
</section>

${side('suppliers', 'For suppliers: stop certificate complaints', 'Get your certificates right before they go out, against industry standards and each customer’s requirements.', [['Fewer formal errors', 'Rule violations are caught before a certificate is issued.'], ['Less rework', 'Fewer corrections, and no preparing the same certificate twice.'], ['Verifiable records', 'Anyone can check who issued the certificate and that it is unchanged.'], ['Reusable data', 'Customers can use it directly in their quality and purchasing work.']], 'An aluminium producer kept getting complaints about formal certificate errors. After switching to digital schemas and verifiable issuance, its customer reported no more.')}
${side('buyers', 'For buyers: make suppliers meet your specification', 'Your purchasing requirements decide what suppliers can declare, not just which documents they send.', [['Control requirements', 'Create and maintain your own purchasing rules.'], ['Less certificate rework', 'Violations are found before issuance, not at goods receiving.'], ['Consistent suppliers', 'The same digital requirements apply to everyone who delivers to you.'], ['Automated receiving', 'Structured data feeds goods receiving, quality and your ERP.']], 'A steel importer uses S1Seven to turn its purchasing specifications into digital rules, and has suppliers issue certificates against them.')}
${industries}
${quotes}

${systems}

<section class="close"><div class="wrap"><h2 data-rise>${d.close}</h2><div class="cta" data-rise><a class="btn" href="${DEMO}">Book a demo</a><a class="lnk" href="${FREE}">Sign up</a></div></div></section>
${foot}`;

export const headerWith = (items) => `<header class="top"><a class="mark" href="#top" data-go="top">${logo()}</a><nav aria-label="Main">${items.map(([n, go]) => `<button type="button" data-go="${go}">${n}</button>`).join('')}</nav><div><a class="login" href="https://app.s1seven.com/auth/sign-in">Log in</a><a class="btn s" href="${DEMO}">Book a demo</a></div></header>`;
export const heroCta = `<div class="cta"><a class="btn" href="${DEMO}">Book a demo</a><a class="lnk" href="${FREE}">Sign up</a></div>`;
