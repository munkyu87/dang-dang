import type { Agent, Decision, LogItem, Project } from "../data";

type Props = {
  decisions: Decision[];
  agents: Agent[];
  projects: Project[];
  logs: LogItem[];
  onDecision: (item: Decision) => void;
  onOpenJira: (item: Decision) => void;
};

export function Sidebar({
  decisions,
  agents,
  projects,
  logs,
  onDecision,
  onOpenJira,
}: Props) {
  return (
    <aside className="sidebar">
      <section className="panel">
        <div className="panel-head">
          <h2>확인 필요</h2>
          <span className="badge">{decisions.length}</span>
        </div>
        {decisions.length === 0 ? (
          <p className="empty-note">대기 중인 결정이 없습니다.</p>
        ) : (
          decisions.map((item) => (
            <div key={item.id} className="decision-item">
              <h3>
                {item.jira ? `${item.jira} · ` : ""}
                {item.title}
              </h3>
              <div className="meta">
                <span>{item.project}</span>
                <span>{item.owner}</span>
                <span>{item.elapsed}</span>
              </div>
              <div className="decision-actions">
                <button type="button" onClick={() => onOpenJira(item)}>
                  Jira 열기
                </button>
                <button type="button" className="primary" onClick={() => onDecision(item)}>
                  완료 처리
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>사업 · 프로젝트</h2>
          <span className="badge">{projects.length}</span>
        </div>
        {projects.map((project) => {
          const open = project.open ?? Math.max(0, project.total - project.done);
          const pct = Math.round(
            ((project.total - open) / Math.max(project.total, 1)) * 100,
          );
          return (
            <div key={project.id} className="project-item">
              <h3>{project.label}</h3>
              <div className="meta">
                <span>
                  미완료 {open} / 전체 {project.total}
                </span>
                <span>{project.status}</span>
              </div>
              <p className="empty-note" style={{ padding: "4px 0 0" }}>
                {project.blurb}
              </p>
              <div className="progress">
                <span style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>사무실 사람들</h2>
          <span className="badge">{agents.length}</span>
        </div>
        {agents.map((agent) => (
          <div key={agent.id} className="person-item">
            <span className={`status-dot ${agent.status}`} />
            <div>
              <h3>{agent.name}</h3>
              <div className="meta">
                <span>{agent.role}</span>
                <span>{agent.task}</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>활동 로그</h2>
          <span className="badge live">LIVE</span>
        </div>
        {logs.map((log) => (
          <div key={log.id} className="log-item">
            <time>{log.time}</time>
            <div>
              <strong>{log.actor}</strong> {log.message}
            </div>
          </div>
        ))}
      </section>
    </aside>
  );
}
