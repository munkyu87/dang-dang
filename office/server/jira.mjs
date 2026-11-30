const DEFAULT_BASE = "https://jinsit.atlassian.net";

export function jiraConfig() {
  const email = process.env.JIRA_EMAIL || process.env.ATLASSIAN_EMAIL || "";
  const token =
    process.env.JIRA_API_TOKEN || process.env.ATLASSIAN_API_TOKEN || "";
  const baseUrl = (
    process.env.JIRA_BASE_URL ||
    process.env.ATLASSIAN_BASE_URL ||
    DEFAULT_BASE
  ).replace(/\/$/, "");
  return {
    email,
    token,
    baseUrl,
    configured: Boolean(email && token),
  };
}

function authHeader(email, token) {
  return `Basic ${Buffer.from(`${email}:${token}`).toString("base64")}`;
}

/**
 * @param {string} jql
 * @param {number} maxResults
 */
export async function searchIssues(jql, maxResults = 80) {
  const { email, token, baseUrl, configured } = jiraConfig();
  if (!configured) {
    throw new Error("JIRA_EMAIL / JIRA_API_TOKEN 이 필요합니다");
  }

  const url = new URL(`${baseUrl}/rest/api/3/search/jql`);
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: authHeader(email, token),
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jql,
      maxResults,
      fields: [
        "summary",
        "status",
        "assignee",
        "issuetype",
        "priority",
        "labels",
        "updated",
        "created",
      ],
    }),
  });

  if (!res.ok) {
    // fallback to classic search
    const classic = new URL(`${baseUrl}/rest/api/3/search`);
    classic.searchParams.set("jql", jql);
    classic.searchParams.set("maxResults", String(maxResults));
    classic.searchParams.set(
      "fields",
      "summary,status,assignee,issuetype,priority,labels,updated,created",
    );
    const res2 = await fetch(classic, {
      headers: {
        Authorization: authHeader(email, token),
        Accept: "application/json",
      },
    });
    if (!res2.ok) {
      const text = await res2.text();
      throw new Error(`Jira search failed: ${res2.status} ${text.slice(0, 200)}`);
    }
    const data2 = await res2.json();
    return normalizeIssues(data2.issues || []);
  }

  const data = await res.json();
  return normalizeIssues(data.issues || data.values || []);
}

/**
 * @param {any[]} issues
 */
function normalizeIssues(issues) {
  return issues.map((issue) => {
    const f = issue.fields || {};
    return {
      key: issue.key,
      summary: f.summary || "",
      status: f.status?.name || "",
      statusCategory: f.status?.statusCategory?.name || "",
      assignee: f.assignee?.displayName || null,
      issueType: f.issuetype?.name || "",
      labels: f.labels || [],
      updated: f.updated || "",
      created: f.created || "",
    };
  });
}

/**
 * @param {string} issueKey
 * @param {string} transitionId
 */
export async function transitionIssue(issueKey, transitionId) {
  const { email, token, baseUrl, configured } = jiraConfig();
  if (!configured) throw new Error("Jira credentials missing");
  const res = await fetch(
    `${baseUrl}/rest/api/3/issue/${issueKey}/transitions`,
    {
      method: "POST",
      headers: {
        Authorization: authHeader(email, token),
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ transition: { id: transitionId } }),
    },
  );
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(`transition failed: ${res.status} ${text.slice(0, 200)}`);
  }
}

/**
 * @param {string} issueKey
 */
export async function listTransitions(issueKey) {
  const { email, token, baseUrl, configured } = jiraConfig();
  if (!configured) throw new Error("Jira credentials missing");
  const res = await fetch(
    `${baseUrl}/rest/api/3/issue/${issueKey}/transitions`,
    {
      headers: {
        Authorization: authHeader(email, token),
        Accept: "application/json",
      },
    },
  );
  if (!res.ok) throw new Error(`list transitions failed: ${res.status}`);
  const data = await res.json();
  return data.transitions || [];
}

export async function completeIssue(issueKey) {
  const transitions = await listTransitions(issueKey);
  const done =
    transitions.find((t) => t.to?.statusCategory?.key === "done") ||
    transitions.find((t) => /완료|done|complete/i.test(t.name));
  if (!done) throw new Error("완료 전환을 찾을 수 없습니다");
  await transitionIssue(issueKey, done.id);
  return done;
}
