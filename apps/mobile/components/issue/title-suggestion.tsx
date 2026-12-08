import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { api } from "@/data/api";
import { useT } from "@/lib/i18n";

interface Props {
  title: string;
  description: string;
  onApply: (value: string) => void;
  confirm?: boolean;
  disabled: boolean;
}

export function TitleSuggestion({ title, description, onApply, confirm, disabled }: Props) {
  const { t } = useT("issues");
  const [suggestion, setSuggestion] = useState("");
  const current = useRef({ title, description });
  current.current = { title, description };
  const generation = useMutation({
    mutationFn: (body: string) => api.suggestIssueTitle(body),
    retry: false,
  });

  function generate() {
    const body = description.trim();
    if (!body || disabled || generation.isPending) return;
    setSuggestion("");
    generation.mutate(body, {
      onSuccess: (result) => {
        if (confirm || current.current.title !== title || current.current.description.trim() !== body) {
          setSuggestion(result);
        } else {
          onApply(result);
        }
      },
    });
  }
  return (
    <View className="items-start gap-2">
      <Button variant="outline" size="sm" disabled={disabled || generation.isPending || !description.trim()} onPress={generate}>
        <Text>{t(generation.isPending ? "suggest_title.pending" : "suggest_title.generate")}</Text>
      </Button>
      {generation.isError && <Text accessibilityLiveRegion="polite">{t("suggest_title.error")}</Text>}
      {!!suggestion && <>
        <Text accessibilityLiveRegion="polite">{suggestion}</Text>
        <View className="flex-row gap-2">
          <Button size="sm" disabled={disabled} onPress={() => { onApply(suggestion); setSuggestion(""); }}>
            <Text>{t("suggest_title.apply")}</Text>
          </Button>
          <Button size="sm" variant="ghost" onPress={() => setSuggestion("")}>
            <Text>{t("suggest_title.dismiss")}</Text>
          </Button>
        </View>
      </>}
    </View>
  );
}
