import type { AgentTask, Issue, IssueTableQuerySpec, IssueTableRowsResponse } from "@multica/core/types";

export function workQuery(projectId?: string): IssueTableQuerySpec {
  return {
    scope: projectId ? { kind: "project", project_id: projectId } : { kind: "workspace" },
    filters: { include_sub_issues: true, statuses: ["cancelled"], negate: ["statuses"] },
    sort: { field: "updated_at", direction: "desc" },
  };
}

export function workIssues(pages: readonly IssueTableRowsResponse[]): Issue[] {
  const rows = new Map<string, Issue>();
  for (const page of pages) {
    for (const { issue } of page.rows) {
      if (!rows.has(issue.id)) rows.set(issue.id, issue);
    }
  }
  return [...rows.values()];
}

export function runningAgentsByIssue(tasks: readonly AgentTask[]) {
  const agents = new Map<string, Set<string>>();
  for (const task of tasks) {
    if (task.status !== "running" || !task.issue_id || !task.agent_id) continue;
    const ids = agents.get(task.issue_id) ?? new Set<string>();
    ids.add(task.agent_id);
    agents.set(task.issue_id, ids);
  }
  return agents;
}
