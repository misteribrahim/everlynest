// E-Signature stamping engine (client-side only, pdf-lib).
// Fields are stored as fractions (0..1) of the *displayed* page size
// (pdf.js viewport at scale 1, rotation applied), so stamping is
// resolution-independent and matches what the user sees in the editor.

export function formatDate(d = new Date()) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

// Display point (origin top-left, y down, in displayed-page points)
// -> PDF user-space point (origin bottom-left, y up, unrotated page).
function toPdf(dx, dy, pw, ph, rot) {
  switch (rot) {
    case 90: return [dy, dx];
    case 180: return [pw - dx, dy];
    case 270: return [pw - dy, ph - dx];
    default: return [dx, ph - dy];
  }
}

function imageDrawArgs(cx0, cy0, cx1, cy1, pw, ph, rot, degrees) {
  const w = cx1 - cx0, h = cy1 - cy0;
  switch (rot) {
    case 90: return { x: cy1, y: cx0, width: w, height: h, rotate: degrees(90) };
    case 180: return { x: pw - cx0, y: cy1, width: w, height: h, rotate: degrees(180) };
    case 270: return { x: pw - cy1, y: ph - cx0, width: w, height: h, rotate: degrees(270) };
    default: return { x: cx0, y: ph - cy1, width: w, height: h };
  }
}

async function stampFields(pdfDoc, pageInfos, fields, signatureImg, initialsImgs, lib) {
  const { StandardFonts, rgb, degrees } = lib;
  const helv = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const timesIt = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const dark = rgb(0.08, 0.13, 0.18);
  const blue = rgb(0.04, 0.42, 0.8);

  for (const f of fields) {
    const page = pdfDoc.getPage(f.page - 1);
    if (!page) continue;
    const info = pageInfos[f.page - 1] || { rotation: 0, viewW: page.getWidth(), viewH: page.getHeight() };
    const rot = ((info.rotation % 360) + 360) % 360;
    const pw = page.getWidth(), ph = page.getHeight();
    const vw = info.viewW, vh = info.viewH;
    const x0 = f.x * vw, y0 = f.y * vh, x1 = (f.x + f.w) * vw, y1 = (f.y + f.h) * vh;
    const wD = x1 - x0, hD = y1 - y0;
    const ink = hexToRgb(f.color);
    const inkRgb = ink ? rgb(ink.r, ink.g, ink.b) : dark;

    if (f.type === 'signature' || (f.type === 'initials' && initialsImgs[f.id])) {
      const img = f.type === 'signature' ? signatureImg : initialsImgs[f.id];
      if (!img) continue;
      const ia = img.width / img.height;
      let dw = Math.min(wD, hD * ia), dh = dw / ia;
      const cx0 = x0 + (wD - dw) / 2, cy0 = y0 + (hD - dh) / 2;
      page.drawImage(img, imageDrawArgs(cx0, cy0, cx0 + dw, cy0 + dh, pw, ph, rot, degrees));
      continue;
    }

    if (f.type === 'checkbox') {
      const s = Math.min(wD, hD);
      const c = [[x0, y0], [x0 + s, y0], [x0 + s, y0 + s], [x0, y0 + s]].map(([a, b]) => toPdf(a, b, pw, ph, rot));
      for (let i = 0; i < 4; i++) {
        const a = c[i], b = c[(i + 1) % 4];
        page.drawLine({ start: { x: a[0], y: a[1] }, end: { x: b[0], y: b[1] }, thickness: 1.4, color: dark });
      }
      if (f.checked) {
        const pts = [[x0 + s * 0.2, y0 + s * 0.55], [x0 + s * 0.42, y0 + s * 0.78], [x0 + s * 0.84, y0 + s * 0.24]]
          .map(([a, b]) => toPdf(a, b, pw, ph, rot));
        page.drawLine({ start: { x: pts[0][0], y: pts[0][1] }, end: { x: pts[1][0], y: pts[1][1] }, thickness: 2.2, color: blue });
        page.drawLine({ start: { x: pts[1][0], y: pts[1][1] }, end: { x: pts[2][0], y: pts[2][1] }, thickness: 2.2, color: blue });
      }
      continue;
    }

    // text / date / initials (fallback font)
    const text = (f.text || '').trim();
    if (!text) continue;
    const font = f.type === 'initials' ? timesIt : helv;
    let size = Math.max(6, hD * 0.62);
    const maxW = Math.max(10, wD - 4);
    const tw = font.widthOfTextAtSize(text, size);
    if (tw > maxW) size = Math.max(6, size * (maxW / tw));
    const baselineDisplayY = y0 + hD * 0.74;
    const [ax, ay] = toPdf(x0 + 2, baselineDisplayY, pw, ph, rot);
    const args = { x: ax, y: ay, size, font, color: f.type === 'initials' ? inkRgb : dark };
    if (rot) args.rotate = degrees(rot);
    page.drawText(text, args);
  }
}

// Build the signed PDF. Everything runs locally; no bytes leave the browser.
// opts: { sourceType:'pdf'|'image', pdfBytes, imageBytes, imageType:'png'|'jpg',
//         imageSize:{w,h}, pageInfos:[{rotation,viewW,viewH}], fields,
//         signaturePng:Uint8Array|null, initialsPng:{[fieldId]:Uint8Array} }
export async function buildSignedPdf(opts) {
  const lib = await import('pdf-lib');
  const { PDFDocument } = lib;
  let pdfDoc, pageInfos = opts.pageInfos;

  if (opts.sourceType === 'image') {
    pdfDoc = await PDFDocument.create();
    const img = opts.imageType === 'png' ? await pdfDoc.embedPng(opts.imageBytes) : await pdfDoc.embedJpg(opts.imageBytes);
    const iw = opts.imageSize.w, ih = opts.imageSize.h;
    let pageW = 612, pageH = 612 * (ih / iw);
    if (pageH > 792) { pageH = 792; pageW = 792 * (iw / ih); }
    const page = pdfDoc.addPage([pageW, pageH]);
    page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH });
    pageInfos = [{ rotation: 0, viewW: pageW, viewH: pageH }];
  } else {
    pdfDoc = await PDFDocument.load(opts.pdfBytes, { ignoreEncryption: false });
  }

  const signatureImg = opts.signaturePng ? await pdfDoc.embedPng(opts.signaturePng) : null;
  const initialsImgs = {};
  for (const [id, bytes] of Object.entries(opts.initialsPng || {})) {
    if (bytes) initialsImgs[id] = await pdfDoc.embedPng(bytes);
  }
  await stampFields(pdfDoc, pageInfos, opts.fields, signatureImg, initialsImgs, lib);
  return pdfDoc.save();
}

// A realistic 2-page sample agreement, generated locally on demand.
// Only ever shown after the user explicitly clicks "Try a sample document".
export async function buildSamplePdf() {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const helv = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const dark = rgb(0.13, 0.19, 0.25), grey = rgb(0.42, 0.49, 0.57), blue = rgb(0.04, 0.42, 0.8);
  const W = 612, H = 792;

  const p1 = doc.addPage([W, H]);
  p1.drawText('EverNest Studio', { x: 56, y: H - 64, size: 17, font: bold, color: rgb(0.04, 0.24, 0.43) });
  p1.drawText('Web Design & Development Services', { x: 56, y: H - 80, size: 9, font: helv, color: grey });
  p1.drawText('Ref: ENS-2026-114', { x: W - 150, y: H - 64, size: 9, font: helv, color: grey });
  p1.drawText('Page 1 of 2', { x: W - 150, y: H - 78, size: 9, font: helv, color: grey });
  p1.drawLine({ start: { x: 56, y: H - 92 }, end: { x: W - 56, y: H - 92 }, thickness: 2, color: blue });
  p1.drawText('SERVICE AGREEMENT', { x: 216, y: H - 128, size: 15, font: bold, color: dark });
  const lines = [
    'This Service Agreement ("Agreement") is made between EverNest Studio ("Provider")',
    'and the client named below ("Client"), effective from the date of signature.',
    '',
    '1. Services. The Provider agrees to design and develop a business website as',
    'described in the attached quotation, including homepage design, mobile-friendly',
    'layout and basic search-engine setup.',
    '',
    '2. Payment. Fifty percent (50%) is payable on signing this Agreement, and the',
    'remaining balance on delivery of the completed website.',
    '',
    '3. Timeline. The Provider will deliver the first design draft within seven (7)',
    'working days of receiving the signed Agreement and initial payment.',
    '',
    'By signing below, both parties agree to the terms set out in this Agreement.',
  ];
  lines.forEach((t, i) => { if (t) p1.drawText(t, { x: 56, y: H - 162 - i * 17, size: 10.5, font: helv, color: dark }); });
  // Signature block (display y fractions: line at ~0.72 of page height)
  const sigY = 190, nameY = 118;
  p1.drawLine({ start: { x: 56, y: sigY }, end: { x: 268, y: sigY }, thickness: 1, color: grey });
  p1.drawText('Client signature', { x: 56, y: sigY - 14, size: 8.5, font: helv, color: grey });
  p1.drawLine({ start: { x: 344, y: sigY }, end: { x: 556, y: sigY }, thickness: 1, color: grey });
  p1.drawText('Date', { x: 344, y: sigY - 14, size: 8.5, font: helv, color: grey });
  p1.drawLine({ start: { x: 56, y: nameY }, end: { x: 268, y: nameY }, thickness: 1, color: grey });
  p1.drawText('Printed name', { x: 56, y: nameY - 14, size: 8.5, font: helv, color: grey });
  p1.drawLine({ start: { x: 344, y: nameY }, end: { x: 556, y: nameY }, thickness: 1, color: grey });
  p1.drawText('Provider signature', { x: 344, y: nameY - 14, size: 8.5, font: helv, color: grey });

  const p2 = doc.addPage([W, H]);
  p2.drawText('SERVICE AGREEMENT — TERMS (continued)', { x: 56, y: H - 64, size: 12, font: bold, color: dark });
  p2.drawText('Page 2 of 2', { x: W - 150, y: H - 64, size: 9, font: helv, color: grey });
  p2.drawLine({ start: { x: 56, y: H - 78 }, end: { x: W - 56, y: H - 78 }, thickness: 2, color: blue });
  const t2 = [
    '4. Revisions. Two rounds of design revisions are included in the quoted price.',
    'Additional revisions are charged at the Provider\'s standard hourly rate.',
    '',
    '5. Ownership. On full payment, the Client owns the final website files and',
    'content. The Provider may display the finished work in its portfolio.',
    '',
    '6. Cancellation. Either party may cancel with seven (7) days\' written notice.',
    'Work completed up to the cancellation date remains payable.',
    '',
    'Please initial below to confirm you have read page 2.',
  ];
  t2.forEach((t, i) => { if (t) p2.drawText(t, { x: 56, y: H - 116 - i * 17, size: 10.5, font: helv, color: dark }); });
  p2.drawLine({ start: { x: 56, y: 150 }, end: { x: 200, y: 150 }, thickness: 1, color: grey });
  p2.drawText('Client initials', { x: 56, y: 136, size: 8.5, font: helv, color: grey });
  p2.drawLine({ start: { x: 300, y: 150 }, end: { x: 444, y: 150 }, thickness: 1, color: grey });
  p2.drawText('Date', { x: 300, y: 136, size: 8.5, font: helv, color: grey });

  return doc.save();
}
