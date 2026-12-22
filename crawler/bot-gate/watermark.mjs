// watermark.mjs
// Hides a signed ID in prose with zero-width characters, and reads it back.
//
//   U+200B = bit 0, U+2060 = bit 1, U+2063 = start/end of a mark
//
// U+FEFF (the BOM) is not used: JavaScript's trim() and \s remove it.
// Use on prose only. In source code, commands, URLs, or passwords, invisible
// characters break things for honest readers who copy them.

import {createHmac, timingSafeEqual} from 'node:crypto';

const ZERO = '\u200B', ONE = '\u2060', EDGE = '\u2063';
const MARK = /\u2063([\u200B\u2060]{80})\u2063/g;

function tag(id, secret) {
  if (!secret || secret.length < 32) throw new Error('secret must be at least 32 characters');
  return createHmac('sha256', secret).update('watermark|' + id).digest().subarray(0, 6);
}

// id: whole number from 0 to 4294967295, e.g. a page number or an issue number.
export function encode(id, secret) {
  if (!Number.isInteger(id) || id < 0 || id > 0xffffffff) throw new Error('id out of range');
  const head = Buffer.alloc(4);
  head.writeUInt32BE(id);
  const bits = [...Buffer.concat([head, tag(id, secret)])]
    .map(b => b.toString(2).padStart(8, '0')).join('');
  return EDGE + bits.replace(/0/g, ZERO).replace(/1/g, ONE) + EDGE;
}

// Puts the mark after every sentence end, so one copied sentence is enough.
export function embed(text, id, secret) {
  const mark = encode(id, secret);
  const out = text.replace(/[。！？]|[.!?](?=\s|$)/g, m => m + mark);
  return out === text ? text + mark : out;
}

// Returns [{id, count}] for marks whose signature is genuine.
export function extract(text, secret) {
  const found = new Map();
  for (const [, body] of text.matchAll(MARK)) {
    const bits = [...body].map(c => (c === ONE ? '1' : '0')).join('');
    const bytes = Buffer.from(bits.match(/.{8}/g).map(b => parseInt(b, 2)));
    const id = bytes.readUInt32BE(0);
    if (timingSafeEqual(bytes.subarray(4), tag(id, secret))) found.set(id, (found.get(id) || 0) + 1);
  }
  return [...found].map(([id, count]) => ({id, count}));
}

export const strip = text => text.replace(/[\u200B\u2060\u2063]/g, '');
