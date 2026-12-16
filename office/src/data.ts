export type AgentStatus = "working" | "waiting" | "idle" | "decision";

export type Agent = {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  task: string;
  room: string;
  x: number;
  y: number;
  mine?: boolean;
  url?: string;
  issueKey?: string;
  unit?: string;
  openCount?: number;
};

export type Decision = {
  id: string;
  title: string;
  project: string;
  owner: string;
  elapsed: string;
  jira?: string;
  url?: string;
  status?: string;
};

export type Project = {
  id: string;
  name: string;
  label: string;
  done: number;
  total: number;
  status: "active" | "done" | "blocked";
  blurb: string;
  open?: number;
};

export type Floor = {
  id: number;
  label: string;
  project: string;
  count: number;
  activity: number;
  unit?: string;
};

export type ZoneLabel = {
  id: string;
  text: string;
  count: number;
  tone: "teal" | "blue" | "amber" | "rose" | "slate";
  x: number;
  y: number;
};

export type LogItem = {
  id: string;
  time: string;
  actor: string;
  message: string;
  url?: string;
};

/** Confluence 솔루션사업부 홈(f8VEbXTJyotv) + SOL 보드 기준 샘플 */
export const AGENTS: Agent[] = [
  {
    id: "a1",
    name: "최문규",
    role: "POS·VAN / 오케스트레이터",
    status: "working",
    task: "SOL-570 렌탈 요구사항",
    room: "pos",
    x: 26,
    y: 38,
    mine: true,
  },
  {
    id: "a2",
    name: "박용화",
    role: "경로당 · 유지보수",
    status: "working",
    task: "헬리녹스 서피스 세팅",
    room: "gyeongrodang",
    x: 58,
    y: 32,
    mine: true,
  },
  {
    id: "a3",
    name: "이강우",
    role: "건설단말기",
    status: "decision",
    task: "상생협력 시범 분석",
    room: "construction",
    x: 74,
    y: 46,
    mine: true,
  },
  {
    id: "a4",
    name: "김재이",
    role: "건설단말기 관리",
    status: "waiting",
    task: "출고·회수 확인 대기",
    room: "construction",
    x: 68,
    y: 58,
  },
  {
    id: "a5",
    name: "pos-bot",
    role: "POS AI",
    status: "working",
    task: "KCP 연동 점검",
    room: "van",
    x: 42,
    y: 52,
  },
  {
    id: "a6",
    name: "van-bot",
    role: "VAN AI",
    status: "idle",
    task: "유휴 · VAN 모니터링",
    room: "van",
    x: 36,
    y: 66,
  },
  {
    id: "a7",
    name: "village-bot",
    role: "AI마을살림e",
    status: "waiting",
    task: "양천구 예산교부 검증",
    room: "gyeongrodang",
    x: 52,
    y: 62,
  },
];

export const DECISIONS: Decision[] = [
  {
    id: "d1",
    title: "렌탈 관리 요구사항 대응방안",
    project: "건설단말기",
    owner: "최문규",
    elapsed: "진행",
    jira: "SOL-570",
  },
  {
    id: "d2",
    title: "퇴직공제 업무대행 상생협력 시범 분석",
    project: "건설단말기",
    owner: "이강우",
    elapsed: "진행",
    jira: "SOL-571",
  },
  {
    id: "d3",
    title: "애플페이·네이버페이 가능 단말기 안내",
    project: "포스·VAN",
    owner: "박용화",
    elapsed: "진행",
    jira: "SOL-546",
  },
];

export const PROJECTS: Project[] = [
  {
    id: "p1",
    name: "pos",
    label: "포스사업",
    done: 42,
    total: 58,
    status: "active",
    blurb: "매장 POS · 모바일 POS · 결제 장비 · 업무시스템",
  },
  {
    id: "p2",
    name: "van",
    label: "VAN",
    done: 18,
    total: 24,
    status: "active",
    blurb: "KCP · NICE · KIS · 다우 · 가맹·승인 운영",
  },
  {
    id: "p3",
    name: "construction",
    label: "건설단말기",
    done: 11,
    total: 20,
    status: "active",
    blurb: "전자카드 단말기 계약 · 출고 · 현장 · 회수",
  },
  {
    id: "p4",
    name: "gyeongrodang",
    label: "경로당",
    done: 27,
    total: 32,
    status: "active",
    blurb: "스마트경로당 · AI마을살림e · 화상교실",
  },
];

export const FLOORS: Floor[] = [
  { id: 5, label: "5F", project: "기타·ERP", count: 3, activity: 0.25 },
  { id: 4, label: "4F", project: "경로당", count: 6, activity: 0.7 },
  { id: 3, label: "3F", project: "건설단말기", count: 5, activity: 0.85 },
  { id: 2, label: "2F", project: "VAN", count: 4, activity: 0.55 },
  { id: 1, label: "1F", project: "포스사업", count: 9, activity: 0.9 },
];

export const ZONES: ZoneLabel[] = [
  { id: "z1", text: "포스", count: 9, tone: "teal", x: 28, y: 28 },
  { id: "z2", text: "VAN", count: 4, tone: "blue", x: 48, y: 40 },
  { id: "z3", text: "건설단말기", count: 5, tone: "amber", x: 74, y: 36 },
  { id: "z4", text: "경로당", count: 6, tone: "rose", x: 56, y: 58 },
  { id: "z5", text: "유지보수", count: 8, tone: "slate", x: 34, y: 68 },
];

export const INITIAL_LOGS: LogItem[] = [
  {
    id: "l1",
    time: "10:45",
    actor: "박용화",
    message: "SOL-574 양천구 AI마을살림e 예산교부 검증 완료",
  },
  {
    id: "l2",
    time: "10:03",
    actor: "박용화",
    message: "SOL-567 헬리녹스 서피스·포터블 모니터 연동 진행",
  },
  {
    id: "l3",
    time: "09:50",
    actor: "van-bot",
    message: "SOL-546 애플페이·네이버페이 단말기 매핑 초안",
  },
  {
    id: "l4",
    time: "09:48",
    actor: "최문규",
    message: "SOL-570 건설단말기 렌탈 관리 요구사항 정리",
  },
  {
    id: "l5",
    time: "09:46",
    actor: "pos-bot",
    message: "카페너른 진동벨 미배출 로그 재분석",
  },
];

export const LOG_POOL = [
  { actor: "최문규", message: "포스 계약·라이선스 갱신 체크리스트 갱신" },
  { actor: "박용화", message: "강서구 스마트경로당 원격 접속 헬스체크" },
  { actor: "이강우", message: "건설단말기 출고 대기열 동기화" },
  { actor: "김재이", message: "이동형 단말기 안전재고 카운트" },
  { actor: "pos-bot", message: "JinPOS ↔ CAT 연동 스모크 테스트" },
  { actor: "van-bot", message: "KCP VAN 가맹점 승인 건수 집계" },
  { actor: "village-bot", message: "AI마을살림e 지출증빙 이상치 탐지" },
];

export type ThemeId = "night" | "warm" | "modern" | "pastel";

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: "warm", label: "Warm Office" },
  { id: "modern", label: "Modern White" },
  { id: "night", label: "Night" },
  { id: "pastel", label: "Pastel" },
];

export type ViewId = "office" | "list" | "history" | "connections" | "settings";

export const VIEWS: { id: ViewId; label: string }[] = [
  { id: "office", label: "오피스" },
  { id: "list", label: "리스트 뷰" },
  { id: "history", label: "히스토리" },
  { id: "connections", label: "연결 관리" },
  { id: "settings", label: "설정" },
];
