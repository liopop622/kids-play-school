// npm run check — production/DEFINITION-OF-1.0.md B 표 검사 모음.
// 지금 있는 검사: 데이터, 그림 빠짐, 소리 빠짐, 끝까지 플레이, 화면 규칙, 무대 배치, 기기(모든 화면이 화면 안), 콘솔 오류.
// 아직 없는 검사(기기·성능·오프라인)는 "아직 없음"으로 보여 줘요(통과로 세지 않아요).
import { startServer } from './server.mjs';
import { playwright, MS, Report } from './lib.mjs';
import data from './check-data.mjs';
import mic from './check-mic.mjs';
import art from './check-art.mjs';
import voice from './check-voice.mjs';
import play from './check-play.mjs';
import stage from './check-stage.mjs';
import device from './check-device.mjs';
import home from './check-home.mjs';

const only = process.argv.slice(2);
// --part 1/3: 무대 배치 검사를 나눠 돌려요(1..n 을 다 돌리면 전체와 같아요)
let part = null;
const pi = only.indexOf('--part');
if (pi >= 0) {
  part = String(only[pi + 1]).split('/').map(Number);
  if (part.length !== 2 || !(part[0] >= 1 && part[0] <= part[1]) || only.join() !== only.filter((a, i) => a === 'stage' || i === pi || i === pi + 1).join() || !only.includes('stage')) {
    console.error('사용법: check.mjs stage --part 1/3'); process.exit(2);
  }
  only.splice(pi, 2);
}
const CHECKS = [['data', data], ['mic', mic], ['art', art], ['voice', voice], ['play', play], ['stage', stage], ['device', device], ['home', home]];

const t0 = Date.now();
const server = await startServer();
const { chromium } = playwright();
const browser = await chromium.launch();
const sink = { errors: [], missingFiles: new Set() };
const reports = [];
try {
  for (const [key, fn] of CHECKS) {
    if (only.length && !only.includes(key)) continue;
    try {
      const r = await fn({ browser, url: server.url, sink, part });
      reports.push(...(Array.isArray(r) ? r : [r]));
    } catch (e) {
      const r = new Report(key); r.fail('검사 자체가 멈췄어요: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')); reports.push(r);
    }
  }
} finally {
  await browser.close();
  await server.close();
}
const con = new Report('콘솔 오류');
[...new Set(sink.errors)].forEach((e) => con.fail(e));
if (!sink.errors.length) con.info('검사 내내 콘솔 오류 0개');
if (sink.missingFiles.size) con.info(`다른 역할이 아직 안 만든 파일 요청(오류로 세지 않음): ${[...sink.missingFiles].sort().join(', ')}`);
reports.push(con);
const todo = new Report('아직 없는 검사');
todo.info('성능(느린 4G), 오프라인, 미니게임 플레이는 다음 마일스톤에서 추가');
reports.push(todo);

const TAG = { pass: '[통과]', warn: '[경고]', fail: '[실패]' };
console.log(`\n== npm run check (${MS} 기준) ==\n`);
for (const r of reports) {
  console.log(`${r === todo ? '[안내]' : TAG[r.status]} ${r.name}`);
  for (const m of r.fails) console.log('   실패: ' + m);
  for (const m of r.warns) console.log('   경고: ' + m);
  for (const m of r.infos) console.log('   ' + m);
}
const failed = reports.filter((r) => r.status === 'fail');
console.log(`\n${failed.length ? '실패 ' + failed.length + '개: ' + failed.map((r) => r.name).join(', ') : '모두 통과'} (${((Date.now() - t0) / 1000).toFixed(1)}초)`);
process.exit(failed.length ? 1 : 0);
