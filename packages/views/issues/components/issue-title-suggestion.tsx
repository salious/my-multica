"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@multica/core/api";
import { Button } from "@multica/ui/components/ui/button";
import { Sparkles } from "@multica/ui/icons";
import { useT } from "../../i18n";

interface Props {
  wsId: string;
  description: string;
  readDescription: () => string;
  readTitle: () => string;
  confirm?: boolean;
  onApply: (title: string) => void;
}

export function IssueTitleSuggestion({ wsId, description, readDescription, readTitle, confirm, onApply }: Props) {
  const { t } = useT("issues");
  const [suggestion, setSuggestion] = useState("");
  const generation = useMutation({
    mutationFn: (body: string) => api.suggestIssueTitle(wsId, body),
    retry: false,
  });

  function generate() {
    const body = readDescription().trim();
    if (!body || generation.isPending) return;
    const initialTitle = readTitle();
    setSuggestion("");
    generation.mutate(body, {
      onSuccess: (title) => {
        if (confirm || readTitle() !== initialTitle || readDescription().trim() !== body) {
          setSuggestion(title);
        } else {
          onApply(title);
        }
      },
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1 text-caption">
      <Button type="button" variant="ghost" size="sm" onClick={generate} disabled={!description.trim() || generation.isPending}>
        <Sparkles className="size-3.5" />
        {generation.isPending ? t(($) => $.suggest_title.pending) : t(($) => $.suggest_title.generate)}
      </Button>
      {generation.isError && <span role="status">{t(($) => $.suggest_title.error)}</span>}
      {suggestion && (
        <>
          <span role="status" className="min-w-0 break-words">{suggestion}</span>
          <Button type="button" size="sm" variant="outline" onClick={() => { onApply(suggestion); setSuggestion(""); }}>
            {t(($) => $.suggest_title.apply)}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setSuggestion("")}>
            {t(($) => $.suggest_title.dismiss)}
          </Button>
        </>
      )}
    </div>
  );
}
