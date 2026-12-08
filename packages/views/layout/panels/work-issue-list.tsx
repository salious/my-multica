"use client";

import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { filteredBuiltinView, isFilteredBuiltinViewKey } from "@multica/core/issue-views/builtin-issue-views";
import { issueViewEverywhereOptions } from "@multica/core/issue-views/queries";
import { todayDateOnly } from "@multica/core/issues/date";
import { viewSidebarNeedsUnread, viewSidebarRequest, type SidebarIssuesRequest } from "@multica/core/issues/sidebar-list";
import { useIssueViewStore } from "@multica/core/issues/stores/view-store";
import { useIssueUnreadIds } from "@multica/core/issues/unread";
import { useWorkspacePaths } from "@multica/core/paths";
import type { Project } from "@multica/core/types";
import { AppLink, useNavigation } from "../../navigation";
import { useBuiltinViewLabel, useBuiltinViewNavigation } from "../../issue-views/builtin-views";
import { PanelSection } from "../panel-nav";
import { SidebarIssueList } from "./sidebar-tree";

export const WORK_LIST_PREFIX = "work-issues:";

interface WorkIssueListProps {
  wsId: string;
  projects: Project[];
  activeIssueId: string | null;
}

export function WorkIssueList({ wsId, projects, activeIssueId }: WorkIssueListProps) {
  const id = useId();
  const paths = useWorkspacePaths();
  const { pathname, searchParams } = useNavigation();
  const labelFor = useBuiltinViewLabel();
  const builtinNav = useBuiltinViewNavigation();
  const all = labelFor("all_issues");
  const project = projects.find((item) => pathname === paths.projectDetail(item.id));
  const onList = pathname === paths.issues() || pathname === paths.myIssues() || !!project;
  const routeViewId = onList ? searchParams.get("view") : null;
  const routeProjectId = project?.id ?? null;
  // The detail route carries only the issue identifier. Retain its originating scope.
  const [scope, setScope] = useState({ viewId: routeViewId, projectId: routeProjectId });
  if (onList && (scope.viewId !== routeViewId || scope.projectId !== routeProjectId)) {
    setScope({ viewId: routeViewId, projectId: routeProjectId });
  }

  const { viewId, projectId } = scope;
  const views = useQuery(issueViewEverywhereOptions(wsId));
  const view = filteredBuiltinView(viewId) ?? views.data?.find((item) => item.id === viewId);
  const needsUnread = !!view && viewSidebarNeedsUnread(view);
  const unread = useIssueUnreadIds(wsId, needsUnread);
  const selectedProject = projects.find((item) => item.id === projectId);
  const label = isFilteredBuiltinViewKey(viewId) ? labelFor(viewId) : view?.name ?? selectedProject?.title ?? all;
  const source = WORK_LIST_PREFIX + (viewId ?? projectId ?? "all");
  let request: SidebarIssuesRequest | null | undefined;
  if (!viewId) {
    const defaults = useIssueViewStore.getInitialState();
    request = {
      table: {
        scope: projectId ? { kind: "project", project_id: projectId } : { kind: "workspace" },
        filters: {
          include_sub_issues: defaults.showSubIssues,
          statuses: defaults.hiddenStatuses,
          negate: ["statuses"],
        },
        sort: { field: defaults.sortBy, direction: defaults.sortDirection },
      },
    };
  } else if (view && (!needsUnread || unread.data)) {
    request = viewSidebarRequest(view, todayDateOnly(), unread.data);
  } else if (!view && views.isSuccess) {
    request = null;
  }

  return (
    <PanelSection
      label={label}
      action={(projectId || viewId) && (
        <AppLink
          href={paths.issues()}
          onNavigateInPlace={() => builtinNav.prepare("all_issues")}
          className="shrink-0 text-caption text-muted-foreground hover:text-foreground"
        >
          {all}
        </AppLink>
      )}
    >
      <SidebarIssueList
        key={source}
        id={id}
        wsId={wsId}
        source={source}
        params={request}
        activeIssueId={activeIssueId}
        paramsError={needsUnread ? unread.isError : views.isError}
        onRetry={() => void (needsUnread ? unread.refetch() : views.refetch())}
      />
    </PanelSection>
  );
}
