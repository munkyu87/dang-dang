import { useEffect, useMemo, useState } from "react";
import {
  ackDecision,
  completeDecision,
  fetchState,
  syncJira,
  type OfficeState,
} from "./api";
import { FloorBar } from "./components/FloorBar";
import { OfficeMap } from "./components/OfficeMap";
import { Sidebar } from "./components/Sidebar";
import {
  AGENTS,
  DECISIONS,
  FLOORS,
  INITIAL_LOGS,
  PROJECTS,
  THEMES,
  VIEWS,
  ZONES,
  type Agent,
  type Decision,
  type Project,
  type ThemeId,
  type ViewId,
} from "./data";
import "./styles.css";

function fallbackState(): OfficeState {
  return {
    source: "bootstrap",
    syncedAt: new Date().toISOString(),
    live: false,
    jiraConfigured: false,
    baseUrl: "https://jinsit.atlassian.net",
    agents: AGENTS,
    decisions: DECISIONS,
    projects: PROJECTS,
    floors: FLOORS,
    zones: ZONES,
    logs: INITIAL_LOGS,
    counts: {
      working: AGENTS.filter((a) => a.status === "working").length,
      waiting: AGENTS.filter((a) => a.status === "waiting").length,
      idle: AGENTS.filter((a) => a.status === "idle").length,
      mine: AGENTS.filter((a) => a.mine).length,
      decision: DECISIONS.length,
      open: DECISIONS.length,
    },
  };
}

function moveAgent(agent: Agent): Agent {
  const jitter = () => (Math.random() - 0.5) * 4;
  return {
    ...agent,
    x: Math.min(88, Math.max(16, agent.x + jitter())),
    y: Math.min(78, Math.max(22, agent.y + jitter())),
  };
}

export default function App() {
  const [theme, setTheme] = useState<ThemeId>("night");
  const [view, setView] = useState<ViewId>("office");
  const [zoom, setZoom] = useState(1);
  const [floor, setFloor] = useState(1);
  const [state, setState] = useState<OfficeState>(fallbackState);
  const [agents, setAgents] = useState<Agent[]>(AGENTS);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  const applyState = (next: OfficeState) => {
    setState(next);
    setAgents(next.agents);
  };

  const refresh = async () => {
    try {
      const next = await fetchState();
      applyState(next);
    } catch (err) {
      setToast(`상태 불러오기 실패 · ${String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    void refresh();
    const poll = window.setInterval(() => void refresh(), 20000);
    return () => window.clearInterval(poll);
  }, []);

  useEffect(() => {
    const moveTimer = window.setInterval(() => {
      setAgents((prev) =>
        prev.map((a) => (a.status === "working" ? moveAgent(a) : a)),
      );
    }, 4200);
    return () => window.clearInterval(moveTimer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    return {
      working: agents.filter((a) => a.status === "working").length,
      waiting: agents.filter((a) => a.status === "waiting").length,
      idle: agents.filter((a) => a.status === "idle").length,
      mine: agents.length,
      decision: state.decisions.length,
    };
  }, [agents, state.decisions]);

  const showToast = (msg: string) => setToast(msg);

  const onAgentClick = (agent: Agent) => {
    if (agent.url) window.open(agent.url, "_blank", "noopener,noreferrer");
    showToast(`${agent.name} · ${agent.task}`);
  };

  const onJoin = (project: Project) => {
    showToast(`${project.label} 구역으로 모입니다`);
    setAgents((prev) =>
      prev.map((a, i) =>
        i < 3
          ? {
              ...a,
              x: project.id === "pos" ? 24 + i * 4 : 72 + i * 3,
              y: project.id === "pos" ? 36 + i * 4 : 48 + i * 3,
              task: `${project.label} 합류`,
              status: "working" as const,
            }
          : a,
      ),
    );
  };

  const onOpenJira = (item: Decision) => {
    const url =
      item.url || `${state.baseUrl}/browse/${item.jira || item.id}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const onDecision = async (item: Decision) => {
    const key = item.jira || item.id;
    try {
      const result = await completeDecision(key);
      showToast(
        result.mode === "jira-complete"
          ? `${key} Jira 완료 처리`
          : `${key} 확인 처리 (로컬)`,
      );
      await refresh();
    } catch {
      await ackDecision(key);
      showToast(`${key} 확인 처리`);
      await refresh();
    }
  };

  const onSync = async () => {
    try {
      const next = await syncJira();
      applyState(next);
      showToast("Jira 실시간 동기화 완료");
    } catch (err) {
      showToast(String((err as Error).message || err));
    }
  };

  const activeFloor = state.floors.find((f) => f.id === floor);
  const sourceLabel = state.live
    ? "Jira LIVE"
    : state.source.includes("snapshot")
      ? "스냅샷"
      : state.source;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden />
          <div>
            <h1>SOL Office</h1>
            <span>솔루션사업부 AI 오피스</span>
          </div>
        </div>

        <div className="top-center">
          <p className="hint">
            브라우저 링크로 열어 운영합니다. 포스 · VAN · 건설단말기 · 경로당
            업무가 SOL 보드와 연결되어 표시됩니다.
            {loading ? " · 불러오는 중…" : ` · ${sourceLabel}`}
            {state.syncedAt
              ? ` · 동기화 ${new Date(state.syncedAt).toLocaleTimeString("ko-KR")}`
              : ""}
          </p>
          <div className="status-pills">
            <span className="pill working">
              <i className="dot" />
              작업 중 <strong>{counts.working}</strong>
            </span>
            <span className="pill waiting">
              <i className="dot" />
              승인 대기 <strong>{counts.waiting}</strong>
            </span>
            <span className="pill idle">
              <i className="dot" />
              유휴 <strong>{counts.idle}</strong>
            </span>
            <span className="pill mine">
              <i className="dot" />
              사무실 인원 <strong>{counts.mine}</strong>
            </span>
            <span className="pill decision">
              <i className="dot" />
              확인 필요 <strong>{counts.decision}</strong>
            </span>
          </div>
        </div>

        <div className="top-right">
          <div className="theme-row" aria-label="분위기">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={theme === t.id ? "active" : ""}
                onClick={() => setTheme(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="view-row" aria-label="뷰">
            <button type="button" onClick={() => void onSync()}>
              {state.jiraConfigured ? "Jira 동기화" : "동기화 안내"}
            </button>
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={view === v.id ? "active" : ""}
                onClick={() => setView(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="main">
        <section className="stage">
          <button
            type="button"
            className="meeting-btn"
            onClick={() => showToast("전체 회의 소집 · 1F 로비로 집합")}
          >
            전체 회의 소집
          </button>

          <div className="stage-toolbar">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setZoom((z) => Math.min(1.35, +(z + 0.1).toFixed(2)))}
              aria-label="확대"
            >
              +
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.1).toFixed(2)))}
              aria-label="축소"
            >
              −
            </button>
          </div>

          {view === "office" ? (
            <OfficeMap
              agents={agents}
              zones={state.zones}
              projects={state.projects}
              zoom={zoom}
              onAgentClick={onAgentClick}
              onJoin={onJoin}
            />
          ) : (
            <div className="list-view">
              <h2>
                {VIEWS.find((v) => v.id === view)?.label}
                {activeFloor ? ` · ${activeFloor.project}` : ""}
              </h2>
              {view === "list" &&
                state.projects.map((p) => (
                  <div key={p.id} className="project-item">
                    <h3>{p.label}</h3>
                    <div className="meta">
                      <span>
                        미완료 {p.open ?? p.total - p.done} / 전체 {p.total}
                      </span>
                      <span>{p.blurb}</span>
                    </div>
                  </div>
                ))}
              {view === "history" &&
                state.logs.map((log) => (
                  <div key={log.id} className="log-item">
                    <time>{log.time}</time>
                    <div>
                      <strong>{log.actor}</strong> {log.message}
                    </div>
                  </div>
                ))}
              {view === "connections" && (
                <div>
                  <p className="empty-note">
                    운영 방식: 이 화면 URL을 북마크하거나 팀에 공유해 사용합니다.
                  </p>
                  <p className="empty-note">
                    Jira 연동: `JIRA_EMAIL`, `JIRA_API_TOKEN` 설정 후 「Jira
                    동기화」를 누르면 LIVE로 갱신됩니다.
                  </p>
                  <p className="empty-note">
                    현재 모드: {sourceLabel}
                    {state.jiraConfigured ? " · 자격증명 있음" : " · 스냅샷/로컬"}
                  </p>
                </div>
              )}
              {view === "settings" && (
                <p className="empty-note">
                  테마·층 배치는 브라우저에서 바로 바꾸면 됩니다. Jira 완료 처리는
                  확인 필요 항목의 버튼으로 실행합니다.
                </p>
              )}
            </div>
          )}
        </section>

        <Sidebar
          decisions={state.decisions}
          agents={agents}
          projects={state.projects}
          logs={state.logs}
          onDecision={(item) => void onDecision(item)}
          onOpenJira={onOpenJira}
        />
      </div>

      <FloorBar floors={state.floors} active={floor} onSelect={setFloor} />

      <div className={`toast${toast ? " show" : ""}`} role="status">
        {toast}
      </div>
    </div>
  );
}
