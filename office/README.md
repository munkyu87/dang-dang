# SOL Office — 솔루션사업부 AI 오피스

브라우저 **링크로 열어 운영**하는 웹앱입니다.  
Confluence [솔루션사업부](https://jinsit.atlassian.net/wiki/spaces/f8VEbXTJyotv/overview) · Jira `SOL` 보드를 아이소메트릭 오피스로 보여 줍니다.

## 어떻게 쓰나요?

1. 앱을 실행하면 `http://127.0.0.1:5173` (개발) 또는 배포 URL이 생깁니다.
2. 그 주소를 북마크하거나 팀에 공유합니다.
3. 화면에서 확인 필요 항목 → **Jira 열기** / **완료 처리**로 운영합니다.
4. 사람·구역·활동 로그는 SOL 이슈 상태를 반영합니다.

설치형 프로그램이 아니라 **웹 링크**로 쓰는 방식입니다.

## 실행

```bash
cd office
npm install
npm run dev
```

- 웹 UI: http://127.0.0.1:5173  
- API: http://127.0.0.1:8787  

자격증명이 없으면 최신 **스냅샷**으로 동작합니다.  
실시간 Jira 연동을 쓰려면:

```bash
export JIRA_EMAIL='you@company.com'
export JIRA_API_TOKEN='...'
export JIRA_BASE_URL='https://jinsit.atlassian.net'   # 선택
npm run dev
```

화면 상단 **Jira 동기화**를 누르면 LIVE로 갱신됩니다.

## 생산 실행

```bash
npm run build
npm start
# http://127.0.0.1:8787
```

## API

| 방법 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/state` | 오피스 상태 |
| POST | `/api/sync` | Jira 강제 동기화 |
| POST | `/api/ack` | `{ "key": "SOL-570" }` 로컬 확인 |
| POST | `/api/complete` | Jira 완료 전환(자격증명 시) 또는 로컬 확인 |
