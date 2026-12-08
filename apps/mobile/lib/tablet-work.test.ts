import { describe, expect, it } from "vitest";
import { EMPTY_ISSUE_TABLE_ROWS_RESPONSE } from "@multica/core/api/schemas";
import { AgentTaskSchema, EMPTY_ISSUE_FALLBACK } from "@/data/schemas";
import { runningAgentsByIssue, workIssues, workQuery } from "./tablet-work";

describe("tablet work list", () => {
  it("keeps the All issues defaults when switching to a project", () => {
    const all = workQuery();
    expect(all.scope.kind).toBe("workspace");
    expect(all.filters).toEqual({ include_sub_issues: true, statuses: ["cancelled"], negate: ["statuses"] });
    expect(all.sort).toEqual({ field: "updated_at", direction: "desc" });
    expect(workQuery("project")).toEqual({ ...all, scope: { kind: "project", project_id: "project" } });
  });

  it("preserves server order across overlapping pages", () => {
    const page = (...ids: string[]) => ({
      ...EMPTY_ISSUE_TABLE_ROWS_RESPONSE,
      rows: ids.map(id => ({ issue: { ...EMPTY_ISSUE_FALLBACK, id }, direct_child_count: 0 })),
    });
    expect(workIssues([page("b", "a"), page("a", "c")]).map(i => i.id)).toEqual(["b", "a", "c"]);
  });

  it("removes finished agents and deduplicates concurrent work on the same issue", () => {
    const task = (status: string, agent_id: string) => AgentTaskSchema.parse({ id: "task", issue_id: "one", agent_id, status });
    const latest = [task("running", "a"), task("queued", "b"), task("running", "c"), task("running", "a")];
    expect([...runningAgentsByIssue(latest).get("one")!]).toEqual(["a", "c"]);
    expect(runningAgentsByIssue([task("completed", "a"), task("failed", "c"), task("cancelled", "b")]).size).toBe(0);
  });
});
