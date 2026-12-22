// 판 고르기: 화면 전체가 한 장면(그 지역 첫 판의 배경). 세 판은 장면 안의 동그란 스티커 원판 + 이름표 + 별 0~3.
// 가로는 바닥선 위에 나란히, 세로는 지그재그 길을 따라 1·2·3. 아직 없는 판은 보이지 않아요.
import { h, tap, frame } from '../ui.js';
import { ICON } from '../icons.js';
import { fitViewBox } from '../bbox.js';
import * as store from '../store.js';
import { scene, levelArt, ground } from '../artlib.js';
import { world as getWorld, region as getRegion, regionLevels } from '../content.js';

// 배경 그림 맨 아래 바닥 면의 색(그림이 모자란 곳을 같은 색으로 이어요)
function floorColor(svg) {
  if (!svg) return null;
  for (const e of [...svg.querySelectorAll('path,rect')].reverse()) {
    if (e.closest('defs,clipPath,mask,pattern')) continue;
    let b; try { b = e.getBBox(); } catch { continue; }
    if (b.width < 1590 || b.y < 500 || b.y + b.height < 999) continue;
    const fill = e.getAttribute('fill') || '';
    const id = /url\(#([^)]+)\)/.exec(fill)?.[1];
    if (!id) return fill || null;
    return svg.querySelector('#' + CSS.escape(id) + ' stop:last-of-type')?.getAttribute('stop-color') || null;
  }
  return null;
}

// 1→2→3 을 잇는 길: 원판 가운데를 지나는 부드러운 점선
function drawPath(list, path) {
  const pts = [...list.querySelectorAll('.lv-disc')].map((d) => {
    const s = d.closest('.lv-spot');
    return [s.offsetLeft + d.offsetLeft + d.offsetWidth / 2, s.offsetTop + d.offsetTop + d.offsetHeight / 2];
  });
  const tall = innerHeight >= innerWidth;
  const d = pts.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = pts[i - 1];
    return tall ? `C${px} ${(py + y) / 2} ${x} ${(py + y) / 2} ${x} ${y}` : `Q${(px + x) / 2} ${Math.max(py, y) + 40} ${x} ${y}`;
  }).join(' ');
  for (const p of path.querySelectorAll('path')) p.setAttribute('d', d);
}

export default {
  id: 'levels',
  async mount(view, p, nav) {
    const w = getWorld(p.world);
    const rr = getRegion(p.region);
    if (!w || !rr) return nav.go('home');
    if (w.lang === 'en') view.classList.add('lang-en');
    const r = rr.region;
    // 판 고르기의 집 버튼은 한 단계 위(지도)로. 지도의 집 버튼이 홈으로 가요.
    frame({ home: 'tap', onHome: () => nav.go('map', { world: w.id }) });
    const bgPic = h('div', { class: 'lv-pic-bg' });
    const floor = h('div', { class: 'lv-floor' });
    const bg = h('div', { class: 'lv-scene', 'aria-hidden': 'true' }, bgPic, floor);
    const list = h('div', { class: 'lv-list' });
    view.append(bg, h('h1', { class: 'title' }, r.name), list);
    nav.say(w.id, r.name);
    const lvls = (await regionLevels(r)).filter((x) => x.data).slice(0, 3);
    if (nav.signal.aborted) return;
    const bgId = lvls[0]?.data.scenes[0].bg || r.bg;
    bgPic.innerHTML = scene(bgId).replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMax slice"');
    const color = floorColor(bgPic.querySelector('svg'));
    if (color) bg.style.setProperty('--floor', color);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    path.setAttribute('class', 'lv-path');
    path.setAttribute('aria-hidden', 'true');
    path.innerHTML = '<path class="edge"/><path class="dash"/>';
    list.append(path);
    const next = lvls.find(({ id }) => !store.levelResult(id)?.done);
    lvls.forEach(({ id, data }, i) => {
      const res = store.levelResult(id);
      const spot = h('div', { class: 'lv-spot pop' + (next?.id === id ? ' next' : ''), style: { animationDelay: i * 80 + 'ms' } },
        h('div', { class: 'lv-disc' },
          h('div', { class: 'lv-pic', html: levelArt(data, w.id), style: { animationDelay: -i * 900 + 'ms' } }),
          h('span', { class: 'badge lv-num' }, String(i + 1))),
        h('div', { class: 'lv-label' },
          h('div', { class: 'card-title' }, data.title),
          h('div', { class: 'stars3' }, [0, 1, 2].map((k) => h('span', { class: 'ico', html: k < (res?.stars || 0) ? ICON.star : ICON.starEmpty })))),
      );
      tap(spot, 'level:' + id, () => nav.go('play', { level: id }), { label: data.title });
      list.append(spot);
      fitViewBox(spot.querySelector('.lv-pic'));
    });

    // 가로: 원판 아래쪽이 배경 바닥선에 서게 (이름표는 바닥 위)
    const layout = () => {
      const tall = innerHeight >= innerWidth;
      const scale = Math.max(bgPic.clientWidth / 1600, bgPic.clientHeight / 1000);
      const groundPx = (1000 - ground(bgId)) * scale;
      const label = Math.max(0, ...[...list.querySelectorAll('.lv-label')].map((e) => e.offsetHeight));
      const free = list.clientHeight - Math.max(0, ...[...list.querySelectorAll('.lv-spot')].map((e) => e.offsetHeight));
      list.style.paddingBottom = tall ? '' : Math.max(0, Math.min(free, groundPx - label)).toFixed(0) + 'px';
      drawPath(list, path);
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null;
    ro?.observe(list);
    nav.signal.addEventListener('abort', () => ro?.disconnect(), { once: true });
    layout();
  },
};
