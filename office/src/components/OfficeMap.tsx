import type { Agent, Project, ZoneLabel } from "../data";

const TONE_BY_STATUS: Record<Agent["status"], string> = {
  working: "teal",
  waiting: "amber",
  idle: "slate",
  decision: "rose",
};

type Props = {
  agents: Agent[];
  zones: ZoneLabel[];
  projects: Project[];
  zoom: number;
  onAgentClick: (agent: Agent) => void;
  onJoin: (project: Project) => void;
};

export function OfficeMap({
  agents,
  zones,
  projects,
  zoom,
  onAgentClick,
  onJoin,
}: Props) {
  const featured = projects.filter((p) => p.status === "active").slice(0, 2);

  return (
    <div className="office-wrap" style={{ transform: `scale(${zoom})` }}>
      <div className="office-scene">
        <div className="iso-floor">
          <div className="room lobby">
            <span className="room-label">로비 · 포스</span>
          </div>
          <div className="room team1">
            <span className="room-label">경로당</span>
          </div>
          <div className="room team2">
            <span className="room-label">건설단말기</span>
          </div>
          <div className="room decision">
            <span className="room-label">결정실</span>
          </div>
          <div className="room lounge">
            <span className="room-label">VAN</span>
          </div>
          <div className="room knowledge">
            <span className="room-label">지식·매뉴얼</span>
          </div>

          <div className="furniture desk-a" />
          <div className="furniture desk-b" />
          <div className="furniture desk-c" />
          <div className="furniture sofa" />
          <div className="furniture table-glow" />
          <div className="tree" />
        </div>

        <div className="labels-layer">
          {zones.map((zone, i) => (
            <div
              key={zone.id}
              className={`zone-chip ${zone.tone}`}
              style={{
                left: `${zone.x}%`,
                top: `${zone.y}%`,
                animationDelay: `${i * 0.25}s`,
              }}
            >
              {zone.text}
              <span className="count">{zone.count}명</span>
            </div>
          ))}

          {featured.map((project, i) => (
            <div
              key={project.id}
              className="project-card"
              style={{
                left: i === 0 ? "22%" : "84%",
                top: i === 0 ? "20%" : "56%",
                animationDelay: `${0.2 + i * 0.15}s`,
              }}
            >
              <h3>{project.label}</h3>
              <p>
                {project.done}/{project.total} 진행
              </p>
              <button type="button" onClick={() => onJoin(project)}>
                모이기
              </button>
            </div>
          ))}
        </div>

        <div className="agents-layer">
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              className="agent"
              data-tone={TONE_BY_STATUS[agent.status]}
              style={{ left: `${agent.x}%`, top: `${agent.y}%` }}
              onClick={() => onAgentClick(agent)}
              title={`${agent.name} · ${agent.role}`}
            >
              <span className={`agent-bubble ${agent.status}`}>{agent.task}</span>
              <span className="agent-sprite" aria-hidden>
                <span className="hood" />
                <span className="face" />
                <span className="body" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
