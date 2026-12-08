"use client";

import { FONT_SIZES, FOLLOW_UI, useAppearanceStore } from "@multica/core/appearance";
import { DropdownMenuItem } from "@multica/ui/components/ui/dropdown-menu";
import { useT } from "../i18n";

export function FontSizeMenuItems() {
  const { t } = useT("settings");
  const size = useAppearanceStore((s) => s.fontSize);
  const set = useAppearanceStore((s) => s.set);
  const index = FONT_SIZES.indexOf(size);
  const larger = FONT_SIZES[index + 1];
  const smaller = FONT_SIZES[index - 1];
  return <>
    <DropdownMenuItem disabled={!larger} onClick={() => larger && set({ fontSize: larger, contentSize: FOLLOW_UI })}>
      {t(($) => $.appearance.font_size.increase)}
    </DropdownMenuItem>
    <DropdownMenuItem disabled={!smaller} onClick={() => smaller && set({ fontSize: smaller, contentSize: FOLLOW_UI })}>
      {t(($) => $.appearance.font_size.decrease)}
    </DropdownMenuItem>
  </>;
}
