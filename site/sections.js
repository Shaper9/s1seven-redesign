import { logo } from './logo.js';
// Everything below the 3D stage: customers, product screens, roles, quotes, systems, closing call and footer.
export const LOGOS = [['thyssenkrupp', 'thyssenkrupp', 132], ['arcelormittal', 'ArcelorMittal', 104], ['basf', 'BASF', 92], ['amag', 'AMAG Austria Metall', 104], ['hkm', 'HKM', 104], ['metinvest', 'Metinvest', 138], ['interfer', 'Interfer Global Steel Trading', 126], ['koenigstahl', 'Königstahl', 144], ['haslinger', 'Haslinger Stahlbau', 124], ['stahlo', 'Stahlo', 92]];
export const DEMO = 'https://www.s1seven.com/contact', FREE = 'https://www.s1seven.com/solutions';
const tick = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const record = `<div class="ui"><header><b>Delivery 80417</b><span>Hot-rolled plate, 12 mm, S355J2</span><i class="ok">${tick}Released</i></header>
<table><thead><tr><th scope="col">Property</th><th scope="col">Your rule</th><th scope="col">Certificate</th><th scope="col"><span class="sr">Result</span></th></tr></thead><tbody>
${[['Carbon', 'max 0.20 %', '0.16 %'], ['Phosphorus', 'max 0.025 %', '0.011 %'], ['Yield strength', 'min 355 MPa', '391 MPa'], ['Tensile strength', '470 to 630 MPa', '548 MPa'], ['Elongation', 'min 22 %', '24 %'], ['Impact at −20 °C', 'min 27 J', '61 J']].map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td><td class="ok" aria-label="Pass">${tick}</td></tr>`).join('')}
</tbody></table><footer><span>Heat MC-4921, Plant A, Linz</span><span>Proof 0x3f8a…c4d1, 12 Apr 2026, 14:32 UTC</span></footer></div>`;
const rule = `<div class="ui"><header><b>Structural plate, S355J2</b><span>Version 4</span></header>
${[['Yield strength', 'at least', '355 MPa', 'up to 16 mm'], ['Yield strength', 'at least', '345 MPa', '16 to 40 mm'], ['Impact energy', 'at least', '27 J', 'at −20 °C']].map(([a, b, c, d]) => `<div class="rule"><em>${a}</em><span>${b}</span><strong>${c}</strong><span>${d}</span></div>`).join('')}
<footer><span>Based on EN 10025-2, with your changes</span><span>Shared with 3 suppliers</span></footer></div>`;
const plants = `<div class="ui"><header><b>Müller Stahlwerke</b><i class="ok">${tick}Qualified</i></header>
<div class="row"><div><em>Plant A, Linz</em><span>TÜV Süd</span></div><span>Valid to 2027</span></div>
<div class="row"><div><em>Plant B, Wien</em><span>DNV</span></div><span class="warn">Expires Dec 2026</span></div></div>`;
const intake = `<div class="scan"><div class="paper" aria-hidden="true"><b>Abnahmeprüfzeugnis 3.1</b>${'<p></p>'.repeat(3)}<p class="hit">Schmelze MC-4921</p>${'<p></p>'.repeat(2)}<p class="hit">Rm 548 N/mm²</p><p></p></div><dl><dt>Heat</dt><dd>MC-4921</dd><dt>Grade</dt><dd>S355J2</dd><dt>Tensile</dt><dd>548 MPa</dd></dl></div>`;

export const quotes = `<section class="quotes"><div class="wrap">
<figure data-rise><blockquote>“To share reduced carbon footprints and recycled content, we need the digital verification layer provided by S1SEVEN rather than just exchanging PDF or Excel files.”</blockquote><figcaption><b>Andreas Wollny</b>Senior Manager Digitalization, BASF</figcaption></figure>
<div><figure data-rise><blockquote>“S1SEVEN provides the tamper-proof transparency that has become an indispensable asset for trust in global supply chains.”</blockquote><figcaption><b>Oliver Sonst</b>CEO, Stahlo Stahlservice</figcaption></figure>
<figure data-rise><blockquote>“S1SEVEN provides the most efficient way to ensure compliance and streamline operations where confidently verifying and communicating traceability is essential.”</blockquote><figcaption><b>Jason Zimmermann</b>CEO, Zimmfor Management Services</figcaption></figure></div>
</div></section>`;
export const foot = `<footer class="foot"><div class="wrap"><span class="mark">${logo()}</span><nav aria-label="Footer">${[['User manual', 'https://manual.s1seven.com/'], ['Developers', 'https://developers.s1seven.com/'], ['Support', 'https://s1seven.zammad.com/'], ['About', 'https://www.s1seven.com/about'], ['Blog', 'https://www.s1seven.com/blog'], ['LinkedIn', 'https://www.linkedin.com/company/s1seven/'], ['Imprint', 'https://www.s1seven.com/imprint'], ['Privacy', 'https://www.s1seven.com/privacy'], ['Terms', 'https://www.s1seven.com/terms']].map(([a, b]) => `<a href="${b}">${a}</a>`).join('')}</nav><span>© 2026 S1SEVEN GmbH</span></div></footer>`;

export const sections = (d) => `
<section class="wrap logos" aria-label="Customers"><h2>Trusted by industry leaders</h2><ul>${LOGOS.map(([f, n, w]) => `<li><img src="logos/${f}.png" alt="${n}" style="width:${w}px" loading="lazy"></li>`).join('')}</ul></section>

<section class="wrap product" id="product">
<h2 class="h" data-rise>One record for every delivery</h2>
<p class="sub" data-rise>The rule, the supplier, the certificate and the result, in one place and in one format.</p>
<div class="bento">
<article class="a" data-rise><div class="tile t1">${record}</div><h3>Every value next to the rule it has to meet</h3></article>
<article class="b" data-rise><div class="tile t2">${rule}</div><h3>Rules you can read, written without code</h3></article>
<article data-rise><div class="tile t3">${plants}</div><h3>Approvals, by site and expiry date</h3></article>
<article data-rise><div class="tile t4">${intake}</div><h3>PDFs in, structured data out</h3></article>
</div><p class="note">Example data.</p>
</section>

<section class="wrap roles">
<h2 class="h" data-rise>What it changes</h2>
<div>${[['Quality', 'Check every delivery instead of a sample, and stop non-conforming material before it is cut.'], ['Procurement', 'Compare suppliers on the same rules, and spend less time chasing and reconciling certificates.'], ['Compliance', 'Hand over traceable, rule-validated data for ESPR, CPR and CBAM.'], ['IT', 'Connect by API, or with add-ons for your ERP and MES. Zero data retention.']].map(([a, b]) => `<article data-rise><h3>${a}</h3><p>${b}</p></article>`).join('')}</div>
</section>

${quotes}

<section class="wrap systems"><h2 class="h" data-rise>Works with what you run today</h2>
<ul data-rise><li><b>SAP</b><a href="https://store.sap.com/dcp/en/product/display-2001016804_live_v1/s1seven-digital-material-passport">On the SAP Store</a></li><li><b>ERP and MES</b><span>Add-ons</span></li><li><b>API</b><a href="https://developers.s1seven.com/">Developers guide</a></li><li><b>Browser</b><span>Web interface</span></li><li><b>ISO 27001</b><span>Certified by TÜV SÜD</span></li></ul></section>

<section class="close"><div class="wrap"><h2 data-rise>${d.close}</h2><div class="cta" data-rise><a class="btn" href="${DEMO}">Get a demo</a><a class="lnk" href="${FREE}">Sign up free</a></div></div></section>
${foot}`;

export const header = `<header class="top"><a class="mark" href="#top" data-go="top">${logo()}</a><nav aria-label="Main">${['Specify', 'Qualify', 'Certify', 'Verify'].map((n, i) => `<button type="button" data-chapter="${i}">${n}</button>`).join('')}</nav><div><a class="login" href="https://app.s1seven.com/auth/sign-in">Log in</a><a class="btn s" href="${DEMO}">Get a demo</a></div></header>`;
export const headerWith = (items) => `<header class="top"><a class="mark" href="#top" data-go="top">${logo()}</a><nav aria-label="Main">${items.map(([n, go]) => `<button type="button" data-go="${go}">${n}</button>`).join('')}</nav><div><a class="login" href="https://app.s1seven.com/auth/sign-in">Log in</a><a class="btn s" href="${DEMO}">Get a demo</a></div></header>`;
export const heroCta = `<div class="cta"><a class="btn" href="${DEMO}">Get a demo</a><a class="lnk" href="${FREE}">Sign up free</a></div>`;
