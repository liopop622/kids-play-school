# M1 라운드 4 소리 요약 (목소리만; 배경음악은 건드리지 않음)

- `lines.mjs --check` 통과. `make.py --prune`: 새·바뀐 문장 34개 생성(467초), 옛 파일 34개 삭제. 전체 489개, 빠진 문장 0.
- 측정(`measure.py`): 잘림 0, 최대 피크 -1.4 dBFS, LUFS 중앙 -16.7(범위 -19.0~-16.4), 앞무음 약 45~70ms, 뒤무음 약 125~160ms.
- 길이 이상치: en 15개(전부 1~4글자 짧은 낱말·짧은 감탄 문장이라 글자당 길이가 큰 것, 문제 없음), ko·num 0.
- 새 문장 중 받아쓰기 CER 높은 것(점수 최저 후보를 골랐는데도): `en_77ab010b` "Hello, whale! You are so big! Whale says, follow me! Splash, splash!" CER 0.32, `en_c9b1cabe` "Shell, shell, hello!" CER 0.33(반복 낱말을 받아쓰기가 합친 듯). 사람 귀 확인 권장.
- 점수: 목소리 약 4/5(수치상 정상, 위 2문장만 확인 필요).
