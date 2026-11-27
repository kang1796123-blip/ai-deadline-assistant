# AI 일정 비서

강의계획서 사진이나 LMS 공지 글을 넣으면 과제·시험·발표 마감을 뽑아 정리하는 대학생용 웹 서비스입니다.
ICT 창업(97) D팀 최종 과제의 MVP입니다.

## 동작 방식

1. 글을 붙여넣거나 강의계획서 사진을 올린다.
2. AI(Gemini)가 과목·항목·마감일을 추출한다. AI를 쓸 수 없으면 규칙 기반 추출로 자동 전환한다.
3. 원문에 `예정`, `변동`, `미정` 같은 표현이 있거나 날짜가 불분명하면 확정하지 않고 **확인 필요**로 표시한다.
4. 학생이 근거(원문)를 확인하고 승인한 일정만 저장한다.
5. 저장한 마감은 D-day와 함께 보여주고, 일정마다 Google 캘린더 추가 링크를 제공한다.

## 구조

| 파일 | 역할 |
|---|---|
| `index.html` | 화면 전체 (HTML·CSS·JS 한 파일) |
| `api/extract.js` | Gemini API로 일정 추출 (서버 함수) |
| `api/health.js` | AI 사용 가능 여부 확인 |
| `vercel.json` | 함수 실행 시간 등 배포 설정 |

## 배포 (Vercel, 무료)

1. Vercel에서 이 저장소를 Import → Framework Preset `Other` → Deploy
2. Settings → Environment Variables에 `GEMINI_API_KEY` 추가 (Google AI Studio 무료 키)
3. Deployments에서 Redeploy

키가 없어도 사이트는 동작하며, 글 붙여넣기는 규칙 기반으로 정리됩니다.

## 개인정보

- 올린 사진과 글은 일정 추출에만 쓰고 서버에 저장하지 않습니다.
- 저장한 마감 목록과 사용 기록은 사용자의 브라우저(localStorage)에만 남습니다.
- Gemini 무료 등급은 입력 내용이 Google 서비스 개선에 쓰일 수 있으므로, 이름·학번은 가리고 올리도록 안내합니다.
