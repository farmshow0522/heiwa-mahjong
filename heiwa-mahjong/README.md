# 평화 리치마작 (Heiwa Riichi Mahjong)

브라우저에서 바로 즐기는 무료 일본 리치 마작 게임. AI 3인과 동풍전, 한글 룰북·용어 사전·초보자 퀴즈 포함. 설치 불필요.

## 🌐 라이브 사이트

배포 후 URL이 여기 들어갑니다. (예: `https://heiwa-mahjong.vercel.app`)

## 🛠 개발

### 빌드
```bash
bash build.sh
```
`src/` 안의 3개 파일을 합쳐 루트의 `index.html`을 생성합니다.

### 로컬 미리보기
```bash
npm run dev
# → http://localhost:8000 에서 index.html 확인
```

## 📁 폴더 구조

```
heiwa-mahjong/
├── src/
│   ├── part1.html      # HTML 골격 + 모든 CSS
│   ├── web_logic.js    # 게임 엔진 (점수 계산, 야쿠, AI)
│   └── part2.js        # UI 컨트롤러 + 룰북·퀴즈·역 표·점수표·용어 사전
├── build.sh            # 조립 스크립트
├── index.html          # 빌드 결과 (Vercel이 이 파일을 배포)
├── package.json        # npm scripts
├── vercel.json         # Vercel 자동 빌드 설정
└── README.md
```

## 🚀 배포 흐름 (Vercel 자동 배포)

1. **GitHub push** → Vercel이 변경 감지
2. **Vercel이 `bash build.sh` 자동 실행** → 새 `index.html` 생성
3. **1~2분 후 라이브 사이트에 반영**

`vercel.json`에 빌드 명령이 정의되어 있어 src 파일만 push해도 자동으로 빌드됩니다.

## 🤖 Claude Code 작업 흐름

이 저장소는 **Claude Code 자동 모드**로 작업하도록 설계되었습니다.

### 예시 지시문

```
"평화 리치마작에서 [기능명] 을 추가/수정해줘.
적절한 src 파일을 수정하고, build.sh로 빌드한 다음
commit + push까지 처리해줘."
```

### Claude Code 자동 처리 단계

1. 어떤 파일을 수정할지 식별
   - **CSS·HTML 구조** → `src/part1.html`
   - **게임 엔진 (점수·야쿠·AI)** → `src/web_logic.js`
   - **UI·룰북·퀴즈·역 표** → `src/part2.js`
2. 변경 적용
3. `bash build.sh` 실행 → `index.html` 갱신
4. `git add -A && git commit -m "..." && git push`
5. Vercel 자동 배포 (1~2분)

### 작업 도메인별 파일 매핑

| 작업 영역 | 파일 |
|---|---|
| 새 역(役) 추가, 점수 계산 변경 | `web_logic.js` |
| AI 동작 변경 | `web_logic.js` |
| 룰북 항목 추가/수정 | `part2.js` (`RULEBOOK_DATA`) |
| 용어 사전 추가 | `part2.js` (`GLOSSARY_DATA`) |
| 역 표 추가 | `part2.js` (`YAKU_DATA`) |
| 룰 옵션(쿠이탕 등) 추가 | `part2.js` (`RULE_OPTIONS`) + `web_logic.js` |
| 초보자 퀴즈 카테고리 | `part2.js` (`genXxxQ` 함수들) |
| 디자인 테마 색상 | `part1.html` (`#title.theme-*`) |
| 게임 화면 레이아웃 | `part1.html` |

## 📝 라이선스

비공개 프로젝트. 코드 공개 시 라이선스 추가 예정.
