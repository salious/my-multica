import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Modal, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { todayDateOnly } from "@multica/core/issues/date";
import { viewSidebarNeedsUnread, viewSidebarRequest } from "@multica/core/issues/sidebar-list";
import { api } from "@/data/api";
import { useWorkspaceStore } from "@/data/workspace-store";
import { projectListOptions } from "@/data/queries/projects";
import { agentTaskSnapshotOptions } from "@/data/queries/agent-task-snapshot";
import { useActorLookup } from "@/data/use-actor-name";
import { useIssueStatuses } from "@/lib/use-issue-statuses";
import { useIsGuest } from "@/lib/use-is-guest";
import { useWSSubscriptions } from "@/lib/use-ws-subscriptions";
import { runningAgentsByIssue, workIssues, workQuery } from "@/lib/tablet-work";
import { useT } from "@/lib/i18n";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { StatusIcon } from "@/components/ui/status-icon";
import { ActorAvatar } from "@/components/ui/actor-avatar";
import { IssueDetailContent } from "@/components/issue/issue-detail-content";

type Scope = { kind: "all" } | { kind: "view" | "project"; id: string; label: string };

export default function WorkTab() {
  const wsId = useWorkspaceStore(s => s.currentWorkspaceId);
  const slug = useWorkspaceStore(s => s.currentWorkspaceSlug);
  return wsId && slug ? <Work key={wsId} wsId={wsId} slug={slug} /> : null;
}

function Work({ wsId, slug }: { wsId: string; slug: string }) {
  const { width } = useWindowDimensions();
  const split = width >= 600;
  const { t } = useT("navigation");
  const guest = useIsGuest();
  const [scope, setScope] = useState<Scope>({ kind: "all" });
  const [selected, setSelected] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const [hint, setHint] = useState("");
  const closeDetail = useCallback(() => setSelected(null), []);
  const projects = useQuery(projectListOptions(wsId));
  const views = useQuery({ queryKey: ["work-views", wsId], queryFn: ({ signal }) => api.savedWorkViews(signal) });
  const view = scope.kind === "view" ? views.data?.find(v => v.id === scope.id) : undefined;
  const needsUnread = !!view && viewSidebarNeedsUnread(view);
  const unread = useQuery({ queryKey: ["work-unread", wsId], queryFn: ({ signal }) => api.unreadWorkIds(signal), enabled: needsUnread });
  const spec = scope.kind === "view"
    ? (view && (!needsUnread || unread.data) ? viewSidebarRequest(view, todayDateOnly(), unread.data)?.table : undefined)
    : workQuery(scope.kind === "project" ? scope.id : undefined);
  const list = useInfiniteQuery({
    queryKey: ["work-rows", wsId, spec],
    enabled: !!spec,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) => api.workRows(spec!, pageParam, signal),
    getNextPageParam: (page, _pages, _prev, cursors) =>
      page.next_cursor && !cursors.includes(page.next_cursor) ? page.next_cursor : undefined,
  });
  const qc = useQueryClient();
  useWSSubscriptions((ws, id) => {
    const refresh = async (name: string) => {
      const key = { queryKey: [name, id] };
      await qc.cancelQueries(key);
      await qc.invalidateQueries(key);
    };
    const rows = () => { void refresh("work-rows"); };
    const refreshViews = () => { void refresh("work-views"); };
    const refreshUnread = () => { void refresh("work-unread"); };
    return [
      ws.on("issue:created", rows), ws.on("issue:updated", rows), ws.on("issue:deleted", rows),
      ws.on("issue_view:changed", refreshViews), ws.on("issue_unread:changed", refreshUnread),
      ws.onReconnect(() => { rows(); refreshViews(); refreshUnread(); }),
    ];
  }, [qc]);
  const issues = useMemo(() => workIssues(list.data?.pages ?? []), [list.data]);
  const snapshot = useQuery(agentTaskSnapshotOptions(wsId));
  const running = useMemo(() => runningAgentsByIssue(snapshot.data ?? []), [snapshot.data]);
  const { getName } = useActorLookup();
  const statuses = useIssueStatuses();
  const scopeLabel = scope.kind === "all" ? t("work.all") : scope.label;

  function choose(next: Scope) {
    setScope(next);
    setSelected(null);
    setHint("");
    setPicker(false);
  }
  function option(key: string, label: string, press: () => void) {
    return <Pressable key={key} accessibilityRole="button" onPress={press} className="px-4 py-3">
      <Text>{label}</Text>
    </Pressable>;
  }
  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-2 border-b border-border">
        <Text className="text-xl font-semibold">{t("work.title")}</Text>
        {!guest && <Button size="sm" onPress={() => router.push(`/${slug}/new-issue`)}><Text>{t("routes.new_issue")}</Text></Button>}
      </View>
      <View className="flex-1 flex-row">
        <View className="border-r border-border" style={{ width: split ? Math.min(380, width * 0.36) : "100%" }}>
          <Pressable accessibilityRole="button" accessibilityHint={t("work.switch")} onPress={() => setPicker(true)}
            className="flex-row items-center justify-between px-4 py-3 border-b border-border">
            <Text numberOfLines={1} className="flex-1 font-semibold">{scopeLabel}</Text><Text>▾</Text>
          </Pressable>
          <FlatList
            key={scope.kind === "all" ? "all" : scope.kind + scope.id}
            data={issues} keyExtractor={item => item.id}
            renderItem={({ item }) => {
              const ids = [...(running.get(item.id) ?? [])];
              const names = ids.map(id => getName("agent", id)).join(", ");
              const label = [item.title, names].filter(Boolean).join(" · ");
              return <Pressable focusable accessibilityRole="button" accessibilityLabel={label}
                accessibilityState={{ selected: selected === item.id }}
                onFocus={() => setHint(label)} onBlur={() => setHint("")}
                onHoverIn={() => setHint(label)} onHoverOut={() => setHint("")}
                onLongPress={() => Alert.alert(item.title, names)}
                onPress={() => { setSelected(item.id); if (!split) router.push(`/${slug}/issue/${item.id}`); }}
                className={`flex-row items-center gap-2 px-3 min-h-11 ${selected === item.id ? "bg-accent" : ""}`}>
                <StatusIcon status={item.status} category={statuses.categoryOf(item.status)} color={statuses.colorOf(item.status)} icon={statuses.iconOf(item.status)} />
                <Text numberOfLines={1} className="flex-1">{item.title}</Text>
                {ids.slice(0, 2).map(id => <ActorAvatar key={id} type="agent" id={id} size={22} />)}
                {ids.length > 2 && <Text className="text-xs">+{ids.length - 2}</Text>}
              </Pressable>;
            }}
            ListEmptyComponent={list.isLoading || (needsUnread && unread.isLoading)
              ? <ActivityIndicator />
              : !list.isError && !unread.isError ? <Text className="px-4 py-3">{t("issues:empty.filtered")}</Text> : null}
            ListFooterComponent={list.isError || unread.isError
              ? <Button variant="outline" onPress={() => void (unread.isError ? unread.refetch() : list.refetch())}><Text>{t("common:actions.retry")}</Text></Button>
              : list.hasNextPage ? <Button variant="ghost" disabled={list.isFetchingNextPage} onPress={() => void list.fetchNextPage()}><Text>{t("work.more")}</Text></Button> : null}
          />
          {!!hint && <Text className="border-t border-border px-3 py-2 text-sm">{hint}</Text>}
        </View>
        {split && <View className="flex-1">{selected
          ? <IssueDetailContent key={selected} id={selected} wsSlug={slug} onClose={closeDetail} />
          : <View className="flex-1 items-center justify-center"><Text className="text-muted-foreground">{t("work.select")}</Text></View>}
        </View>}
      </View>
      <Modal transparent visible={picker} onRequestClose={() => setPicker(false)} animationType="fade">
        <View className="flex-1 justify-center items-center bg-black/40 p-6">
          <View className="max-h-[80%] w-full max-w-md rounded-xl bg-background p-2">
            <ScrollView>
              {option("all", t("work.all"), () => choose({ kind: "all" }))}
              {option("inbox", t("tabs.inbox"), () => { setPicker(false); router.push(`/${slug}/inbox`); })}
              {option("pins", t("more_menu.pinned"), () => { setPicker(false); router.push(`/${slug}/more/pins`); })}
              <Text className="px-4 pt-3 font-semibold">{t("more_menu.projects")}</Text>
              {projects.data?.filter(p => !p.archived_at).map(p => option(p.id, p.title, () => choose({ kind: "project", id: p.id, label: p.title })))}
              {projects.isError && option("retry-projects", t("common:actions.retry"), () => void projects.refetch())}
              <Text className="px-4 pt-3 font-semibold">{t("work.views")}</Text>
              {views.data?.map(v => option(v.id, v.name, () => choose({ kind: "view", id: v.id, label: v.name })))}
              {views.isError && option("retry-views", t("common:actions.retry"), () => void views.refetch())}
            </ScrollView>
            <Button variant="ghost" onPress={() => setPicker(false)}><Text>{t("common:actions.cancel")}</Text></Button>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
