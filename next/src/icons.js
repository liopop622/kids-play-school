// 화면 틀의 아이콘(집, 별, 트로피, 다시 듣기, 다음, 지도, 자물쇠, 귀, 입, 톱니, 재생).
// next/art 가 icon(name) 을 내보내면 그 3D 아이콘을 쓰고, 없으면 아래 엔진 자체 아이콘을 써요.
import { icon as artIcon } from './artlib.js';

const S = (body, vb = '0 0 64 64') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const BASE = {
  home: S('<path d="M8 30 32 10l24 20" fill="none" stroke="#2B2440" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 28v24h12V40h10v12h12V28" fill="#FF8A5B" stroke="#2B2440" stroke-width="5" stroke-linejoin="round"/>'),
  star: S('<path d="M32 5l8.2 16.7 18.4 2.7-13.3 13 3.1 18.3L32 47l-16.4 8.7 3.1-18.3-13.3-13 18.4-2.7z" fill="#FFC93C" stroke="#E59A00" stroke-width="3" stroke-linejoin="round"/>'),
  starEmpty: S('<path d="M32 5l8.2 16.7 18.4 2.7-13.3 13 3.1 18.3L32 47l-16.4 8.7 3.1-18.3-13.3-13 18.4-2.7z" fill="#EDE3D3" stroke="#CDBFA8" stroke-width="3" stroke-linejoin="round"/>'),
  trophy: S('<path d="M20 8h24v14a12 12 0 0 1-24 0z" fill="#FFC93C" stroke="#E59A00" stroke-width="3"/><path d="M20 12H10a10 10 0 0 0 10 12M44 12h10a10 10 0 0 1-10 12" fill="none" stroke="#E59A00" stroke-width="4"/><path d="M28 34h8v8h-8zM20 44h24v8H20z" fill="#E59A00"/>'),
  replay: S('<path d="M14 24h10l12-10v36L24 40H14z" fill="#2B2440"/><path d="M42 22a14 14 0 0 1 0 20M47 16a22 22 0 0 1 0 32" fill="none" stroke="#2B2440" stroke-width="5" stroke-linecap="round"/>'),
  next: S('<circle cx="32" cy="32" r="28" fill="#4CC38A"/><path d="M26 18l16 14-16 14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  again: S('<circle cx="32" cy="32" r="28" fill="#FF8A5B"/><path d="M44 26a13 13 0 1 0 1 12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M46 14v13H33" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'),
  againPlain: S('<path d="M50 24a21 21 0 1 0 2 17" fill="none" stroke="#6B6385" stroke-width="8" stroke-linecap="round"/><path d="M53 9v17H36" fill="none" stroke="#6B6385" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'),
  map: S('<circle cx="32" cy="32" r="28" fill="#5B8DEF"/><path d="M16 20l10-4 12 4 10-4v28l-10 4-12-4-10 4z" fill="#fff"/><path d="M26 16v28M38 20v28" stroke="#5B8DEF" stroke-width="3"/>'),
  lock: S('<rect x="14" y="28" width="36" height="26" rx="6" fill="#8B7355"/><path d="M22 28v-6a10 10 0 0 1 20 0v6" fill="none" stroke="#8B7355" stroke-width="6"/><circle cx="32" cy="40" r="4" fill="#FFF8EC"/>'),
  ear: S('<path d="M22 40c0-20 6-30 16-30s14 8 14 16c0 10-10 12-10 22 0 6-4 10-10 10-6 0-8-4-8-8" fill="#FFD1B8" stroke="#2B2440" stroke-width="4" stroke-linecap="round"/><path d="M32 30c0-6 3-9 7-9s6 3 6 6" fill="none" stroke="#2B2440" stroke-width="4" stroke-linecap="round"/>'),
  mouth: S('<circle cx="32" cy="32" r="28" fill="#FF8A5B"/><path d="M18 30c4 12 24 12 28 0z" fill="#fff" stroke="#2B2440" stroke-width="4" stroke-linejoin="round"/>'),
  gear: S('<circle cx="32" cy="32" r="10" fill="none" stroke="#8B7355" stroke-width="6"/><path d="M32 6v10M32 48v10M6 32h10M48 32h10M13.6 13.6l7 7M43.4 43.4l7 7M13.6 50.4l7-7M43.4 20.6l7-7" stroke="#8B7355" stroke-width="6" stroke-linecap="round"/>'),
  // 스티커북: 별 붙은 두툼한 책
  book: S('<path d="M12 12a8 8 0 0 1 8-8h32a4 4 0 0 1 4 4v44a4 4 0 0 1-4 4H20a4 4 0 0 0 0 8h34" fill="#FF7A8A" stroke="#B8425A" stroke-width="3" stroke-linejoin="round"/><path d="M19 56h35v8H20a4 4 0 0 1-1-8z" fill="#FFF6E2"/><path d="M19 5v51" stroke="#B8425A" stroke-width="3"/><path d="M38 15l4.7 9.5 10.5 1.5-7.6 7.4 1.8 10.5L38 39l-9.4 4.9 1.8-10.5-7.6-7.4 10.5-1.5z" fill="#FFD24A" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'),
  play: S('<circle cx="32" cy="32" r="28" fill="#fff" fill-opacity=".9"/><path d="M26 18l20 14-20 14z" fill="#FF7A3D"/>'),
};

// 계약의 아이콘 이름 (art.icon(name))
export const ART_ICONS = ['home', 'star', 'trophy', 'next', 'replay', 'map', 'lock', 'ear', 'mouth', 'gear', 'play'];

// 빈 별: art 별이 있으면 같은 그림을 흐리게(재질을 맞추려고), 없으면 엔진 빈 별.
function emptyStar() {
  const s = artIcon('star');
  return s ? s.replace(/<svg\b/, '<svg data-empty="1" style="filter:grayscale(1) brightness(1.25) opacity(.45)"') : BASE.starEmpty;
}

export const ICON = {};
for (const k of Object.keys(BASE)) {
  Object.defineProperty(ICON, k, {
    enumerable: true,
    get: () => (k === 'starEmpty' ? emptyStar() : (artIcon(k) || BASE[k])),
  });
}
