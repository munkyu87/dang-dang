/** @typedef {{ key: string, summary: string, status: string, statusCategory: string, assignee: string | null, issueType: string, labels: string[], updated: string, created: string }} RawIssue */

const ROOM_BY_UNIT = {
  pos: { x: 26, y: 38, room: "lobby" },
  van: { x: 36, y: 62, room: "lounge" },
  construction: { x: 72, y: 48, room: "team2" },
  gyeongrodang: { x: 56, y: 34, room: "team1" },
  erp: { x: 44, y: 58, room: "knowledge" },
};

const UNIT_META = {
  pos: {
    id: "pos",
    label: "포스사업",
    blurb: "매장 POS · 모바일 POS · 결제 장비 · 업무시스템",
  },
  van: {
    id: "van",
    label: "VAN",
    blurb: "KCP · NICE · KIS · 다우 · 가맹·승인 운영",
  },
  construction: {
    id: "construction",
    label: "건설단말기",
    blurb: "전자카드 단말기 계약 · 출고 · 현장 · 회수",
  },
  gyeongrodang: {
    id: "gyeongrodang",
    label: "경로당",
    blurb: "스마트경로당 · AI마을살림e · 화상교실",
  },
  erp: {
    id: "erp",
    label: "기타·ERP",
    blurb: "ERP · 신규 사업 · 공통 관리",
  },
};

/**
 * @param {string} summary
 * @param {string[]} labels
 */
export function detectUnit(summary, labels = []) {
  const text = `${summary} ${(labels || []).join(" ")}`.toLowerCase();
  if (
    /건설|전자카드|퇴직공제|렌탈 관리|상생협력/.test(text) ||
    labels.includes("건설단말기")
  ) {
    return "construction";
  }
  if (
    /경로당|마을살림|강서|마포|양천|화상교실|스마트경로/.test(text) ||
    /양천구청|마포구청|강서구청/.test(labels.join(","))
  ) {
    return "gyeongrodang";
  }
  if (/van|kcp|nice|kis|다우|결제 전환|애플페이|네이버페이|가맹/.test(text)) {
    return "van";
  }
  if (/erp|영업관리|mdm/.test(text)) return "erp";
  return "pos";
}

/**
 * @param {RawIssue} issue
 */
export function mapStatus(issue) {
  const cat = issue.statusCategory || "";
  const name = issue.status || "";
  if (cat === "완료" || cat === "Done") return "done";
  if (name === "로그" || name === "대기" || cat === "해야 할 일") {
    if (/계약|청구|승인|라이선스|분석|대응방안/.test(issue.summary)) {
      return "decision";
    }
    return "waiting";
  }
  if (name === "진행" || cat === "진행 중") return "working";
  return "idle";
}

/**
 * @param {string} iso
 */
function formatTime(iso) {
  try {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes(),
    ).padStart(2, "0")}`;
  } catch {
    return "--:--";
  }
}

/**
 * @param {string} iso
 */
function elapsedLabel(iso) {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.round(ms / 60000));
  if (mins < 60) return `${mins}분`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours}시간`;
  return `${Math.round(hours / 24)}일`;
}

/**
 * @param {RawIssue[]} issues
 * @param {{ acked?: Record<string, string>, baseUrl?: string }} opts
 */
export function buildOfficeState(issues, opts = {}) {
  const acked = opts.acked || {};
  const baseUrl = opts.baseUrl || "https://jinsit.atlassian.net";
  const open = issues.filter((i) => mapStatus(i) !== "done");
  const recent = [...issues].sort(
    (a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime(),
  );

  /** @type {Record<string, RawIssue[]>} */
  const byPerson = {};
  for (const issue of open) {
    const name = issue.assignee || "미배정";
    if (!byPerson[name]) byPerson[name] = [];
    byPerson[name].push(issue);
  }

  const agents = Object.entries(byPerson).map(([name, personIssues], idx) => {
    const primary = personIssues[0];
    const unit = detectUnit(primary.summary, primary.labels);
    const slot = ROOM_BY_UNIT[unit];
    const status = mapStatus(primary);
    const agentStatus =
      status === "done" ? "idle" : /** @type {any} */ (status);
    return {
      id: `person-${idx}`,
      name,
      role: UNIT_META[unit].label,
      status: agentStatus,
      task: `${primary.key} ${primary.summary.replace(/^\[.*?\]\s*/, "").slice(0, 28)}`,
      room: slot.room,
      x: Math.min(86, slot.x + (idx % 3) * 4),
      y: Math.min(76, slot.y + (idx % 2) * 6),
      mine: true,
      issueKey: primary.key,
      url: `${baseUrl}/browse/${primary.key}`,
      unit,
      openCount: personIssues.length,
    };
  });

  const decisions = open
    .filter((i) => {
      if (acked[i.key]) return false;
      const st = mapStatus(i);
      return (
        st === "decision" ||
        st === "waiting" ||
        i.issueType === "계약·청구" ||
        i.status === "로그"
      );
    })
    .slice(0, 12)
    .map((i) => {
      const unit = detectUnit(i.summary, i.labels);
      return {
        id: i.key,
        title: i.summary.replace(/^\[.*?\]\s*/, ""),
        project: UNIT_META[unit].label,
        owner: i.assignee || "미배정",
        elapsed: elapsedLabel(i.updated),
        jira: i.key,
        url: `${baseUrl}/browse/${i.key}`,
        status: i.status,
      };
    });

  /** @type {Record<string, { open: number, done: number, total: number }>} */
  const counts = {
    pos: { open: 0, done: 0, total: 0 },
    van: { open: 0, done: 0, total: 0 },
    construction: { open: 0, done: 0, total: 0 },
    gyeongrodang: { open: 0, done: 0, total: 0 },
    erp: { open: 0, done: 0, total: 0 },
  };

  for (const issue of issues) {
    const unit = detectUnit(issue.summary, issue.labels);
    counts[unit].total += 1;
    if (mapStatus(issue) === "done") counts[unit].done += 1;
    else counts[unit].open += 1;
  }

  const projects = Object.keys(UNIT_META).map((id) => {
    const c = counts[id];
    const total = Math.max(c.total, 1);
    return {
      id,
      name: id,
      label: UNIT_META[id].label,
      done: c.done,
      total,
      status: c.open > 0 ? "active" : "done",
      blurb: UNIT_META[id].blurb,
      open: c.open,
    };
  });

  const floors = [
    {
      id: 5,
      label: "5F",
      project: "기타·ERP",
      count: counts.erp.open,
      activity: Math.min(1, counts.erp.open / 5 + 0.1),
      unit: "erp",
    },
    {
      id: 4,
      label: "4F",
      project: "경로당",
      count: counts.gyeongrodang.open,
      activity: Math.min(1, counts.gyeongrodang.open / 5 + 0.15),
      unit: "gyeongrodang",
    },
    {
      id: 3,
      label: "3F",
      project: "건설단말기",
      count: counts.construction.open,
      activity: Math.min(1, counts.construction.open / 5 + 0.2),
      unit: "construction",
    },
    {
      id: 2,
      label: "2F",
      project: "VAN",
      count: counts.van.open,
      activity: Math.min(1, counts.van.open / 5 + 0.15),
      unit: "van",
    },
    {
      id: 1,
      label: "1F",
      project: "포스사업",
      count: counts.pos.open,
      activity: Math.min(1, counts.pos.open / 8 + 0.25),
      unit: "pos",
    },
  ];

  const zones = [
    {
      id: "z1",
      text: "포스",
      count: counts.pos.open,
      tone: "teal",
      x: 28,
      y: 28,
    },
    {
      id: "z2",
      text: "VAN",
      count: counts.van.open,
      tone: "blue",
      x: 48,
      y: 40,
    },
    {
      id: "z3",
      text: "건설단말기",
      count: counts.construction.open,
      tone: "amber",
      x: 74,
      y: 36,
    },
    {
      id: "z4",
      text: "경로당",
      count: counts.gyeongrodang.open,
      tone: "rose",
      x: 56,
      y: 58,
    },
    {
      id: "z5",
      text: "유지보수",
      count: open.filter((i) => i.issueType === "장애·유지보수").length,
      tone: "slate",
      x: 34,
      y: 68,
    },
  ];

  const logs = recent.slice(0, 20).map((i) => ({
    id: `${i.key}-${i.updated}`,
    time: formatTime(i.updated),
    actor: i.assignee || "시스템",
    message: `${i.key} · ${i.status} · ${i.summary.replace(/^\[.*?\]\s*/, "").slice(0, 48)}`,
    url: `${baseUrl}/browse/${i.key}`,
  }));

  return {
    source: "jira",
    syncedAt: new Date().toISOString(),
    baseUrl,
    agents,
    decisions,
    projects,
    floors,
    zones,
    logs,
    counts: {
      working: agents.filter((a) => a.status === "working").length,
      waiting: agents.filter((a) => a.status === "waiting").length,
      idle: agents.filter((a) => a.status === "idle").length,
      mine: agents.length,
      decision: decisions.length,
      open: open.length,
    },
  };
}
