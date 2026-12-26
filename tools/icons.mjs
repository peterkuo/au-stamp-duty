// Custom minimalist stepped-roof & bracket icon for au-stamp-duty (#f5f3ec ink on #1d5b49 eucalyptus).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.042;
  const dotR = n * 0.048;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Minimalist gable roofline
      const r1 = distToSegment(u, v, n * 0.2, n * 0.46, n * 0.5, n * 0.22);
      const r2 = distToSegment(u, v, n * 0.5, n * 0.22, n * 0.8, n * 0.46);
      // House walls & base
      const w1 = distToSegment(u, v, n * 0.28, n * 0.42, n * 0.28, n * 0.78);
      const w2 = distToSegment(u, v, n * 0.72, n * 0.42, n * 0.72, n * 0.78);
      const base = distToSegment(u, v, n * 0.24, n * 0.78, n * 0.76, n * 0.78);
      // Three ascending tax-bracket bars inside
      const b1 = distToSegment(u, v, n * 0.4, n * 0.68, n * 0.4, n * 0.62);
      const b2 = distToSegment(u, v, n * 0.5, n * 0.68, n * 0.5, n * 0.54);
      const b3 = distToSegment(u, v, n * 0.6, n * 0.68, n * 0.6, n * 0.46);
      const roofPeakDot = Math.hypot(u - n * 0.5, v - n * 0.22);
      const isLine = Math.min(r1, r2, w1, w2, base, b1, b2, b3) < stroke;
      const isAccent = roofPeakDot < dotR;
      const color = isAccent ? 0xd9a441 : isLine ? 0xf5f3ec : 0x1d5b49;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
