---
name: ship-1-0
description: 사양서 기준 1.0 자동 제작 루프를 한 라운드(또는 마일스톤 끝까지) 돌린다. "1.0 진행", "다음 라운드", "/ship-1-0"일 때 쓴다.
---

# /ship-1-0

너는 지금부터 `.claude/agents/director.md`의 지휘자다. 그 파일을 먼저 읽고 그대로 따른다.

## 인자
- 없음: 한 라운드만 돌고 멈춤.
- `milestone`: 지금 마일스톤 통과 또는 사용자 질문이 생길 때까지 라운드를 반복.
- `kickoff`: 킥오프만 (결정 8개 묻기 + M0 첫 라운드 계획).

## 순서
1. `production/STATE.md`를 읽는다. 작업 브랜치를 확인하고 최신으로 맞춘다(없으면 `main`에서 만든다).
2. **킥오프가 안 됐으면**: `production/DECISIONS.md`의 미정 항목 8개를 추천 기본값과 함께 한 메시지로 사용자에게 보낸다. 답을 기다리는 동안 결정이 필요 없는 M0 작업(엔진 뼈대, 자동 검사, 스키마)을 진행한다.
3. 지휘자의 "한 라운드" 6단계를 돈다. 역할 에이전트는 Agent 도구로 `subagent_type`에 역할 이름(engineer, content-writer, art-director, sound-director, playtester, gameplay-quality)을 주고 띄운다. 파일 소유가 겹치지 않는 제작 역할은 동시에, 심사 역할도 동시에.
   **모델 (사용자 지시, 2026-12-21)**: 기획·검토만 Opus, 제작·테스트는 Sonnet. Agent 호출마다 `model`을 꼭 직접 넘긴다 — 에이전트 파일의 `model:`은 세션을 새로 열기 전엔 반영되지 않는 것을 확인함. director·gameplay-quality = `opus`, engineer·content-writer·art-director·sound-director·playtester = `sonnet`. 단순 반복(같은 검사 다시 돌리기, 파일 옮기기)은 `haiku`도 됨.
4. 라운드 끝에 `STATE.md`(라운드 기록 한 줄), `BACKLOG.md`, `SCORECARD.md`를 갱신하고 작업 브랜치에 커밋·푸시한다. 커밋 메시지: `round M?-R?: 요약`.
5. 마일스톤 통과면 지휘자의 "마일스톤 마무리"를 따른다.
6. 사용자에게 보내는 말은 짧게: 결과 한 줄, 점수 평균, 남은 P0/P1 수, 다음 할 일. 묻는 것이 있으면 맨 앞에.

## 멈추는 때
- 막는 결정(DECISIONS ★)의 답이 없어 할 일이 남지 않을 때
- M1 공개 확인, RC 실제 플레이 피드백, 1.0 승인 같은 사람 확인 지점
- 마일스톤 6라운드 초과, 같은 P0가 3라운드 연속
- 되돌릴 수 없는 일(공개 사이트 교체, 데이터 삭제)이 필요할 때
