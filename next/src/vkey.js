// 음성 파일 키 (원본). CONTRACTS: key = world + '_' + FNV-1a 32비트(text, UTF-8) 8자리 16진수.
// 브라우저와 node(18+) 양쪽에서 그대로 import 해서 써요.
const enc = new TextEncoder();

export function fnv1a(text) {
  let h = 0x811c9dc5;
  for (const b of enc.encode(String(text))) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function vkey(world, text) {
  return world + '_' + fnv1a(text);
}
