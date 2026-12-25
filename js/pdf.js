// Nejmenší možné PDF: každá strana je jeden obrázek JPEG na celou A4. Vzniká v iPadu, nic se nikam neposílá.
const A4 = [595.28, 841.89];

// pages = [{ jpeg: Uint8Array, w, h }] v bodech obrázku
export function makePdf(pages, title = '') {
  const enc = new TextEncoder(); const parts = []; const at = []; let size = 0;
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const obj = (n, head, stream) => { at[n] = size; put(`${n} 0 obj\n${head}\n`); if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); } put('endobj\n'); };
  const hex = [...`\uFEFF${title}`].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  put('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, k) => `${4 + k * 3} 0 R`).join(' ')}] >>`);
  obj(3, `<< /Title <${hex}> >>`);
  pages.forEach((p, k) => {
    const n = 4 + k * 3; const draw = enc.encode(`q ${A4[0]} 0 0 ${A4[1]} 0 0 cm /I Do Q`);
    obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.join(' ')}] /Resources << /XObject << /I ${n + 1} 0 R >> >> /Contents ${n + 2} 0 R >>`);
    obj(n + 1, `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`, p.jpeg);
    obj(n + 2, `<< /Length ${draw.length} >>`, draw);
  });
  const xref = size; const count = at.length;
  put(`xref\n0 ${count}\n0000000000 65535 f \n${at.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`);
  put(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
