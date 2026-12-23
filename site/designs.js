// Copy, theme and chapter timing for each study. Example values (heats, plants, readings) are illustrative.
export const DESIGNS = {
  heat: {
    title: 'Every heat, proven.', lead: 'S1SEVEN turns your specification into rules, then checks the certificate behind every delivery before the material reaches production.',
    at: [1.25, 2.75, 4.25, 5.75], end: 8.05,
    chapters: [
      ['Specify', 'You set the limits.', 'Standards, regulation and contract terms become rules that software can enforce. You write them in a form, not in code.'],
      ['Qualify', 'The plant has to pass too.', 'Approvals are checked by organisation, site and product, and you hear about an expiry before it matters.'],
      ['Certify', 'The certificate becomes data.', 'PDF or structured, every certificate is read into one record: heat number, chemistry, mechanical tests.'],
      ['Verify', 'The steel carries its proof.', 'Every value is compared with your rule. A pass creates a time-stamped, tamper-proof record.'],
    ],
    close: 'Bring us one heat and its certificate.',
  },
  coil: {
    title: 'Proof that travels with the material.', lead: 'Steel gets cut, sold and shipped again. S1SEVEN keeps its certificate attached as verified data, from the mill to the last buyer.',
    at: [1.25, 2.75, 4.25, 5.75], end: 8.05,
    chapters: [
      ['Specify', 'It starts with your specification.', 'Turn standards, regulation and contract terms into rules once. Share them with every supplier who needs them.'],
      ['Qualify', 'Then the supplier is checked.', 'Approvals count only if they are valid for that organisation, that site and that product on the day of delivery.'],
      ['Certify', 'Every test result is read in.', 'Certificates arrive as PDFs or data and end up in one common structure, EN 10204 included.'],
      ['Verify', 'And the proof goes with it.', 'Whoever holds the material next can check the record for themselves. Nobody has to retype anything.'],
    ],
    close: 'Send your next coil out with its proof.',
  },
  tensile: {
    title: 'Steel gets tested. So should its certificate.', lead: 'A lab pulls the bar until it breaks. S1SEVEN does the same for the paperwork: every value, on every delivery, against your specification.',
    at: [1.0, 2.35, 3.7, 5.55], end: 7.8,
    chapters: [
      ['Specify', 'You draw the line.', 'Your minimum becomes a rule. Everything that arrives is measured against it.'],
      ['Qualify', 'Only approved plants count.', 'A good number from the wrong site is still the wrong steel. Approvals are checked before the values are.'],
      ['Certify', 'The results become data.', 'Yield, tensile, elongation. Whatever format the certificate comes in, the values land in the same place.'],
      ['Verify', '391 clears 355.', 'The comparison is made, recorded and time-stamped. That record is your conformity proof.'],
    ],
    close: 'Put your own specification to the test.',
  },
  inspect: {
    title: 'One of these 510 bars is wrong.', lead: 'Same size, same finish, same paperwork. Click the one you’d reject.',
    at: [1.0, 2.35, 3.6, 5.6], end: 8,
    chapters: [
      ['Specify', 'You can’t see it. Nobody can.', 'The fault is in the numbers. So the first step is writing down which numbers you accept.'],
      ['Qualify', 'Check who made it.', 'S1SEVEN looks up every bar’s supplier and confirms the approval is valid for that site and product.'],
      ['Certify', 'Read every certificate.', 'All 510 records are extracted and compared with your rules. Not a sample. All of them.'],
      ['Verify', 'There it is.', 'Its certificate says 341 MPa. Your limit is 355. It never reaches production.'],
    ],
    close: 'Find out what’s already in your yard.',
  },
  flow: { own: true },
};
