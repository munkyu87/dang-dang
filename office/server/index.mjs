import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { completeIssue, jiraConfig, searchIssues } from "./jira.mjs";
import { buildOfficeState } from "./map.mjs";
import { ackIssue, readAcks, readSnapshot, writeSnapshot } from "./store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const PORT = Number(process.env.PORT || 8787);
const JQL_OPEN =
  process.env.SOL_JQL ||
  'project = SOL AND statusCategory != Done ORDER BY updated DESC';
const JQL_RECENT =
  process.env.SOL_JQL_RECENT ||
  "project = SOL AND updated >= -21d ORDER BY updated DESC";

const app = express();
app.use(express.json());

async function loadIssues({ force = false } = {}) {
  const cfg = jiraConfig();
  if (cfg.configured) {
    try {
      const [open, recent] = await Promise.all([
        searchIssues(JQL_OPEN, 80),
        searchIssues(JQL_RECENT, 80),
      ]);
      const byKey = new Map();
      for (const issue of [...recent, ...open]) byKey.set(issue.key, issue);
      const issues = [...byKey.values()];
      writeSnapshot({
        syncedAt: new Date().toISOString(),
        source: "jira-live",
        baseUrl: cfg.baseUrl,
        issues,
      });
      return { issues, source: "jira-live", baseUrl: cfg.baseUrl, live: true };
    } catch (err) {
      if (!force) {
        const snap = readSnapshot();
        if (snap?.issues) {
          return {
            issues: snap.issues,
            source: "snapshot-fallback",
            baseUrl: snap.baseUrl || cfg.baseUrl,
            live: false,
            warning: String(err.message || err),
          };
        }
      }
      throw err;
    }
  }

  const snap = readSnapshot();
  if (!snap?.issues) {
    throw new Error(
      "스냅샷이 없고 Jira 자격증명(JIRA_EMAIL, JIRA_API_TOKEN)도 없습니다",
    );
  }
  return {
    issues: snap.issues,
    source: snap.source || "snapshot",
    baseUrl: snap.baseUrl || cfg.baseUrl,
    live: false,
  };
}

async function getState() {
  const loaded = await loadIssues();
  const state = buildOfficeState(loaded.issues, {
    acked: readAcks(),
    baseUrl: loaded.baseUrl,
  });
  return {
    ...state,
    source: loaded.source,
    live: loaded.live,
    warning: loaded.warning || null,
    jiraConfigured: jiraConfig().configured,
  };
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    jiraConfigured: jiraConfig().configured,
    hasSnapshot: Boolean(readSnapshot()?.issues?.length),
  });
});

app.get("/api/state", async (_req, res) => {
  try {
    res.json(await getState());
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.post("/api/sync", async (_req, res) => {
  try {
    if (!jiraConfig().configured) {
      return res.status(400).json({
        error:
          "JIRA_EMAIL, JIRA_API_TOKEN 환경변수를 설정하면 실시간 동기화가 됩니다",
      });
    }
    const loaded = await loadIssues({ force: true });
    const state = buildOfficeState(loaded.issues, {
      acked: readAcks(),
      baseUrl: loaded.baseUrl,
    });
    res.json({
      ...state,
      source: loaded.source,
      live: true,
      jiraConfigured: true,
    });
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.post("/api/ack", (req, res) => {
  const key = String(req.body?.key || "");
  if (!/^SOL-\d+$/i.test(key)) {
    return res.status(400).json({ error: "key 형식이 올바르지 않습니다" });
  }
  ackIssue(key.toUpperCase());
  res.json({ ok: true, key: key.toUpperCase() });
});

app.post("/api/complete", async (req, res) => {
  const key = String(req.body?.key || "").toUpperCase();
  if (!/^SOL-\d+$/.test(key)) {
    return res.status(400).json({ error: "key 형식이 올바르지 않습니다" });
  }

  const cfg = jiraConfig();
  if (!cfg.configured) {
    ackIssue(key);
    return res.json({
      ok: true,
      mode: "local-ack",
      message: "자격증명 없음 · 로컬에서만 확인 처리했습니다",
      url: `${cfg.baseUrl}/browse/${key}`,
    });
  }

  try {
    const transition = await completeIssue(key);
    ackIssue(key);
    await loadIssues({ force: true });
    res.json({
      ok: true,
      mode: "jira-complete",
      transition: transition.name,
      url: `${cfg.baseUrl}/browse/${key}`,
    });
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

const dist = path.join(ROOT, "dist");
app.use(express.static(dist));
app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(dist, "index.html"), (err) => {
    if (err) next();
  });
});

app.listen(PORT, "0.0.0.0", () => {
  const cfg = jiraConfig();
  console.log(`SOL Office API http://127.0.0.1:${PORT}`);
  console.log(
    cfg.configured
      ? "Jira: live credentials configured"
      : "Jira: snapshot mode (set JIRA_EMAIL + JIRA_API_TOKEN for live)",
  );
});
