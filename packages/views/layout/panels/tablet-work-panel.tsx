"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@multica/core/api";
import { useIssueStatuses } from "@multica/core/issue-statuses/hooks";
import { issueKeys } from "@multica/core/issues/queries";
import { issueRouteRef, useWorkspacePaths } from "@multica/core/paths";
import type { IssueTableQuerySpec } from "@multica/core/types";
import { useT } from "../../i18n";
import { IssueContextMenuProvider } from "../../issues/actions";
import { InfiniteScrollSentinel } from "../../issues/components/infinite-scroll-sentinel";
import { useStatusLabel } from "../../issues/utils/status-label";
import { useNavigation } from "../../navigation";
import { PanelBody, PanelHeader } from "../panel-nav";
import { SidebarIssueRow } from "./sidebar-tree";

export function TabletWorkPanel({ wsId, guest }: { wsId: string; guest: boolean }) {
  const { t } = useT("layout");
  const { t: tCommon } = useT("common");
  const paths = useWorkspacePaths();
  const { pathname } = useNavigation();
  const statuses = useIssueStatuses(wsId);
  const statusLabel = useStatusLabel(wsId);
  const query: IssueTableQuerySpec = {
    scope: guest ? { kind: "my", relation: "involved" } : { kind: "workspace" },
    filters: { include_sub_issues: true },
    sort: { field: "updated_at", direction: "desc" },
  };
  const list = useInfiniteQuery({
    queryKey: [...issueKeys.tableRows(wsId, query, { kind: "none" }, null, false, null), "tablet-list"],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => api.listIssueTableRows({
      query,
      group: { kind: "none" },
      group_key: null,
      hierarchy: { enabled: false },
      parent_id: null,
      page: { cursor: pageParam, limit: 50 },
    }),
    getNextPageParam: (page, _pages, _cursor, cursors) =>
      page.next_cursor && !cursors.includes(page.next_cursor) ? page.next_cursor : undefined,
  });
  const seen = new Set<string>();
  const issues = (list.data?.pages ?? []).flatMap((page) => page.rows.flatMap(({ issue }) => {
    if (seen.has(issue.id)) return [];
    seen.add(issue.id);
    return [issue];
  }));
  function retry() {
    if (list.isFetchNextPageError) void list.fetchNextPage();
    else void list.refetch();
  }

  return (
    <>
      <PanelHeader title={t(($) => $.spaces.work)} />
      <IssueContextMenuProvider variant="sidebar">
        <PanelBody>
          <ul data-tablet-issue-list aria-label={t(($) => $.spaces.work)}>
            {issues.map((issue) => {
              const href = paths.issueDetail(issueRouteRef(issue));
              return (
                <li key={issue.id}>
                  <SidebarIssueRow wsId={wsId} issue={issue} href={href} direct locating={false}
                    active={pathname === href || pathname === `${paths.issues()}/${issue.id}`}
                    statusColor={statuses.colorOf(issue.status)} statusIcon={statuses.iconOf(issue.status)}
                    statusLabel={statusLabel(issue.status)} />
                </li>
              );
            })}
          </ul>
          {list.isPending && <p className="px-2 text-body">{tCommon(($) => $.loading)}</p>}
          {list.isSuccess && !issues.length && <p className="px-2 text-body">{t(($) => $.panels.work.project_issues_empty)}</p>}
          {list.isError && <button className="px-2 text-body" onClick={retry}>
            {t(($) => $.panels.work.project_issues_error)} · {t(($) => $.panels.work.project_issues_retry)}
          </button>}
          {list.hasNextPage && !list.isError && !list.isFetching && (
            <InfiniteScrollSentinel onVisible={() => void list.fetchNextPage()} loading={false} />
          )}
        </PanelBody>
      </IssueContextMenuProvider>
    </>
  );
}
