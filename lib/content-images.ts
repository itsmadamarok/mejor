// lib/content-images.ts
// Server-side helper (uses node:fs; import only from Server Components) for article HTML (Phase 1, IMG/CWV fix).
// Adds intrinsic width/height (read from the real file header), lazy loading
// and async decoding to <img> tags inside article HTML, so inline images do not
// cause layout shift and do not compete with the LCP image.
// It never changes src/alt/class and never invents images. If a file cannot be
// read or parsed, the tag is left with only loading/decoding added.
import fs from 'node:fs';
import path from 'node:path';

type Size = { width: number; height: number };

const cache = new Map<string, Size | null>();

function parseWebp(buf: Buffer): Size | null {
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
  }
  if (chunk === 'VP8 ') {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === 'VP8L') {
    const b = buf.readUInt32LE(21);
    return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function parsePng(buf: Buffer): Size | null {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

export function getLocalImageSize(src: string): Size | null {
  if (!src.startsWith('/') || src.startsWith('//')) return null;
  if (cache.has(src)) return cache.get(src)!;
  let size: Size | null = null;
  try {
    const clean = src.split(/[?#]/)[0].replace(/\/{2,}/g, '/');
    const file = path.join(process.cwd(), 'public', clean);
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(64);
    fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);
    size = parseWebp(buf) ?? parsePng(buf);
  } catch {
    size = null;
  }
  cache.set(src, size);
  return size;
}

/** Adds width/height, loading and decoding attributes to <img> tags. */
export function enhanceContentImages(html: string): string {
  let index = 0;
  return html.replace(/<img\b([^>]*?)\s*(\/?)>/g, (match, attrs: string, selfClose: string) => {
    const i = index++;
    let extra = '';
    const src = /\ssrc=["']([^"']+)["']/.exec(` ${attrs}`)?.[1];
    if (src && !/\swidth=/.test(attrs) && !/\sheight=/.test(attrs)) {
      const size = getLocalImageSize(src);
      if (size && size.width > 0 && size.height > 0) extra += ` width="${size.width}" height="${size.height}"`;
    }
    if (!/\sloading=/.test(attrs)) extra += i === 0 ? '' : ' loading="lazy"';
    if (!/\sdecoding=/.test(attrs)) extra += ' decoding="async"';
    return `<img${attrs}${extra}${selfClose ? ' /' : ''}>`;
  });
}
