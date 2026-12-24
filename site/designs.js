// Copy and chapter timing for each study. Example values (heats, readings, companies) are illustrative.
export const DESIGNS = {
  heat: {
    title: 'Every heat, proven.', lead: 'S1Seven replaces error-prone material certificates with verifiable data, checked against the buyer’s requirements before it is issued.',
    at: [1.25, 2.75, 4.25, 5.75], end: 8.05,
    chapters: [
      ['Digitize', 'Requirements become rules.', 'Industry standards and the buyer’s own specification turn into rules that software can check. You set them once.'],
      ['Capture', 'The mill enters its results.', 'Heat number, chemistry and mechanical tests go in as structured data, by hand or straight from your systems.'],
      ['Validate', 'Checked before it leaves.', 'Every declared value is compared with the rules. If one is off, the certificate is blocked before it is issued.'],
      ['Issue', 'Signed, and ready to use.', 'A digital signature shows who issued the certificate and that nothing has changed since. Verifying it takes seconds.'],
    ],
    close: 'Start with your most problematic certificate.',
  },
  coil: {
    title: 'Proof that travels with the material.', lead: 'Steel gets cut, sold and shipped again. S1Seven gives it a digitally signed record that every buyer can verify, from the mill onwards.',
    at: [1.25, 2.75, 4.25, 5.75], end: 8.05,
    chapters: [
      ['Digitize', 'It starts with what the buyer needs.', 'The buyer’s specification becomes a set of digital rules, and every supplier works from the same ones.'],
      ['Capture', 'The mill adds the results.', 'Chemistry and test values are entered once, as data. Nobody has to retype a PDF further down the chain.'],
      ['Validate', 'A mistake stops here.', 'Values that miss the specification are blocked before the certificate is issued, not found after the coil arrives.'],
      ['Issue', 'And the proof goes with it.', 'The signed record travels with the steel. Whoever holds it next can verify the issuer and the values in seconds.'],
    ],
    close: 'Start with one specification and one supplier.',
  },
  tensile: {
    title: 'Steel gets tested. So should its certificate.', lead: 'A lab pulls the bar until it breaks. S1Seven tests the certificate too: every declared value, against the buyer’s requirements, before it is issued.',
    at: [1.0, 2.35, 3.7, 5.55], end: 7.8,
    chapters: [
      ['Digitize', 'The buyer draws the line.', 'The minimum in the specification becomes a rule, and every declared value is measured against it.'],
      ['Capture', 'The producer adds the result.', 'Yield, tensile, elongation. The values go in as data, in the same place every time.'],
      ['Validate', 'Checked before it is signed.', 'A value under the line blocks the certificate. The producer sees it first, not the customer.'],
      ['Issue', '391 clears 355.', 'So the certificate is signed and issued, and the buyer gets values that already meet the specification.'],
    ],
    close: 'Put your own specification to the test.',
  },
  inspect: {
    title: 'One of these 510 bars is wrong.', lead: 'Same size, same finish, same paperwork. Click the one you’d reject.',
    at: [1.0, 2.35, 3.6, 5.6], end: 8,
    chapters: [
      ['Digitize', 'You can’t see it. Nobody can.', 'The fault is in the numbers. So the first step is turning the buyer’s requirements into rules.'],
      ['Capture', 'Give every bar its numbers.', 'Test results go in as structured data, so software can read all 510 of them.'],
      ['Validate', 'Check every single one.', 'Each declared value is compared with the rules. Not a sample. All of them.'],
      ['Issue', 'There it is.', 'Yield 341 MPa, and the buyer needs 355. Its certificate is blocked before it is issued, so the customer never sees the mistake.'],
    ],
    close: 'Catch the error before your customer does.',
  },
  flow: { own: true },
  gauge: {
    title: 'No fit.<br>No certificate.', lead: 'S1Seven is a gauge for material certificates. Every declared value has to fit the buyer’s requirements before anything is issued.',
    at: [1.2, 2.6, 4.0, 5.55, 7.15], end: 9.2,
    chapters: [
      ['Digitize', 'The buyer cuts the gauge.', 'Industry standards and purchasing requirements become digital rules. You cut it once and use it for every supplier.'],
      ['Capture', 'The producer brings the part.', 'Heat number, chemistry and test results come in as structured data. This bar declares 0.31 % carbon.'],
      ['Validate', 'It stops here.', 'The buyer needs 0.22 % or less. The certificate is blocked before it is issued, not after it reaches the customer.'],
      ['Issue', 'This one goes through.', 'Every value fits, so the certificate is signed and issued. Anyone can verify it in seconds.'],
      ['Repeat', 'Steel, timber or chemicals.', 'Every material has its own requirements. The check works the same way for all of them.'],
    ],
    close: 'Bring us your tightest specification.',
  },
  halves: { own: true },
};
