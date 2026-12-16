import type {
  Agent,
  Decision,
  Floor,
  LogItem,
  Project,
  ZoneLabel,
} from "./data";

export type OfficeState = {
  source: string;
  syncedAt: string;
  live: boolean;
  jiraConfigured: boolean;
  warning?: string | null;
  baseUrl: string;
  agents: Agent[];
  decisions: Decision[];
  projects: Project[];
  floors: Floor[];
  zones: ZoneLabel[];
  logs: LogItem[];
  counts: {
    working: number;
    waiting: number;
    idle: number;
    mine: number;
    decision: number;
    open: number;
  };
};

async function parseJson(res: Response) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function fetchState(): Promise<OfficeState> {
  const res = await fetch("/api/state");
  return parseJson(res);
}

export async function syncJira(): Promise<OfficeState> {
  const res = await fetch("/api/sync", { method: "POST" });
  return parseJson(res);
}

export async function ackDecision(key: string) {
  const res = await fetch("/api/ack", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });
  return parseJson(res);
}

export async function completeDecision(key: string) {
  const res = await fetch("/api/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });
  return parseJson(res);
}
