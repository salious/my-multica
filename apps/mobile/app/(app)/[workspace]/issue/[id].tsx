import { useLocalSearchParams } from "expo-router";
import { IssueDetailContent } from "@/components/issue/issue-detail-content";

export default function IssueDetail() {
  // `highlight` + `h` come from inbox deep-link (apps/mobile/app/(app)/
  // [workspace]/(tabs)/inbox.tsx). `highlight` is the target comment id;
  // `h` is a per-tap nonce so re-tapping the same row re-fires the
  // scroll-and-flash effect.
  const { id, workspace: wsSlug, highlight, h } = useLocalSearchParams<{
    id: string;
    workspace: string;
    highlight?: string;
    h?: string;
  }>();
  return <IssueDetailContent id={id} wsSlug={wsSlug} highlight={highlight} h={h} />;
}
