# SOL Office — 솔루션사업부 AI 오피스

Confluence [솔루션사업부](https://jinsit.atlassian.net/wiki/spaces/f8VEbXTJyotv/overview) 구조를 아이소메트릭 AI 오피스로 시각화한 MVP입니다.

## 사업 구역

| 층/구역 | 사업 | 내용 |
| --- | --- | --- |
| 1F | 포스사업 | 매장 POS · 모바일 POS · 결제 장비 |
| 2F | VAN | KCP · NICE · KIS 등 결제 VAN |
| 3F | 건설단말기 | 전자카드 단말기 계약·출고·현장·회수 |
| 4F | 경로당 | 스마트경로당 · AI마을살림e · 화상교실 |
| 5F | 기타·ERP | ERP · 신규 사업 |

샘플 인물·이슈는 Jira `SOL` 보드의 진행 중 티켓을 참고했습니다.

## 실행

```bash
cd office
npm install
npm run dev
```

브라우저에서 `http://127.0.0.1:5173` 을 엽니다.

## 다음에 연결할 수 있는 것

- Jira SOL 보드 실시간 이슈 → 에이전트 상태/결정 필요
- Confluence 공간 페이지 → 지식·매뉴얼 룸
- 실제 담당자 배치·당직 스케줄
