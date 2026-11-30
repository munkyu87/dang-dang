import { useEffect, useMemo, useState } from "react";
import { FloorBar } from "./components/FloorBar";
import { OfficeMap } from "./components/OfficeMap";
import { Sidebar } from "./components/Sidebar";
import {
  AGENTS,
  DECISIONS,
  FLOORS,
  INITIAL_LOGS,
  LOG_POOL,
  PROJECTS,
  THEMES,
  VIEWS,
  ZONES,
  type Agent,
  type Decision,
  type LogItem,
  type Project,
  type ThemeId,
  type ViewId,
} from "./data";
import "./styles.css";

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function moveAgent(agent: Agent): Agent {
  const jitter = () => (Math.random() - 0.5) * 6;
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
  const [agents, setAgents] = useState(AGENTS);
  const [logs, setLogs] = useState<LogItem[]>(INITIAL_LOGS);
  const [decisions, setDecisions] = useState(DECISIONS);
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const moveTimer = window.setInterval(() => {
      setAgents((prev) =>
        prev.map((a) => (a.status === "working" ? moveAgent(a) : a)),
      );
    }, 4200);

    const logTimer = window.setInterval(() => {
      const sample = LOG_POOL[Math.floor(Math.random() * LOG_POOL.length)];
      setLogs((prev) =>
        [
          {
            id: `l-${Date.now()}`,
            time: nowTime(),
            actor: sample.actor,
            message: sample.message,
          },
          ...prev,
        ].slice(0, 12),
      );
    }, 7000);

    return () => {
      window.clearInterval(moveTimer);
      window.clearInterval(logTimer);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const working = agents.filter((a) => a.status === "working").length;
    const waiting = agents.filter((a) => a.status === "waiting").length;
    const idle = agents.filter((a) => a.status === "idle").length;
    const mine = agents.filter((a) => a.mine).length;
    const decision = agents.filter((a) => a.status === "decision").length;
    return { working, waiting, idle, mine, decision };
  }, [agents]);

  const showToast = (msg: string) => setToast(msg);

  const onAgentClick = (agent: Agent) => {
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

  const onDecision = (item: Decision) => {
    showToast(`${item.jira ?? item.id} 확인 완료로 표시`);
    setDecisions((prev) => prev.filter((d) => d.id !== item.id));
    setLogs((prev) => [
      {
        id: `l-dec-${Date.now()}`,
        time: nowTime(),
        actor: "나",
        message: `${item.jira ?? item.title} 결정 완료`,
      },
      ...prev,
    ]);
  };

  const activeFloor = FLOORS.find((f) => f.id === floor);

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
            포스 · 건설단말기 · 경로당 · VAN 사업 구역입니다. 캐릭터는 SOL 이슈·
            Confluence 업무 이벤트에 맞춰 움직이고, 방 이름은 실제 사업·프로젝트와
            대응합니다. (샘플 데이터)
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
              나의 에이전트 <strong>{counts.mine}</strong>
            </span>
            <span className="pill decision">
              <i className="dot" />
              결정 필요 <strong>{counts.decision + decisions.length}</strong>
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
              zones={ZONES}
              projects={PROJECTS}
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
                PROJECTS.map((p) => (
                  <div key={p.id} className="project-item">
                    <h3>{p.label}</h3>
                    <div className="meta">
                      <span>
                        {p.done}/{p.total}
                      </span>
                      <span>{p.blurb}</span>
                    </div>
                  </div>
                ))}
              {view === "history" &&
                logs.map((log) => (
                  <div key={log.id} className="log-item">
                    <time>{log.time}</time>
                    <div>
                      <strong>{log.actor}</strong> {log.message}
                    </div>
                  </div>
                ))}
              {view === "connections" && (
                <p className="empty-note">
                  Confluence 솔루션사업부 공간 · Jira SOL 보드 연동은 다음 단계에서
                  연결합니다. 현재는 샘플 데이터로 동작합니다.
                </p>
              )}
              {view === "settings" && (
                <p className="empty-note">
                  테마·층·에이전트 배치를 저장하는 설정 화면 자리입니다.
                </p>
              )}
            </div>
          )}
        </section>

        <Sidebar
          decisions={decisions}
          agents={agents}
          projects={PROJECTS}
          logs={logs}
          onDecision={onDecision}
        />
      </div>

      <FloorBar floors={FLOORS} active={floor} onSelect={setFloor} />

      <div className={`toast${toast ? " show" : ""}`} role="status">
        {toast}
      </div>
    </div>
  );
}
