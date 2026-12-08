import { useLayoutEffect } from "react";
import { CoreProvider } from "@multica/core/platform";
import { pickLocale } from "@multica/core/i18n";
import { ThemeProvider } from "@multica/ui/components/common/theme-provider";
import { Toaster } from "@multica/ui/components/ui/sonner";
import { MotionProvider } from "@multica/views/common/motion-provider";
import { AppearanceSync } from "@multica/views/common/appearance-sync";
import { RESOURCES } from "@multica/views/locales";
import { AppContent } from "./App";
import { createDesktopLocaleAdapter } from "./platform/i18n-adapter";
import { useTabStore } from "./stores/tab-store";
import { useWindowOverlayStore } from "./stores/window-overlay-store";

function clearSession() {
  useTabStore.getState().reset();
  useWindowOverlayStore.getState().close();
}

const identity = { platform: "mobile", os: "android", version: "0.1.2" };

export function TabletApp() {
  const adapter = createDesktopLocaleAdapter(navigator.language);
  const locale = pickLocale(adapter);
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    const viewport = document.querySelector('meta[name="viewport"]');
    // Keep the docked desktop navigation on portrait tablets as well.
    const resize = () => viewport?.setAttribute("content", `width=${Math.max(1024, screen.width)}`);
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [locale]);
  return (
    <MotionProvider>
      <ThemeProvider>
        <AppearanceSync />
        <CoreProvider apiBaseUrl={location.origin} wsUrl={`wss://${location.host}/ws`}
          identity={identity} locale={locale} resources={{ [locale]: RESOURCES[locale] }}
          localeAdapter={adapter} onLogout={clearSession} onSessionExpired={clearSession}>
          <AppContent />
        </CoreProvider>
        <Toaster />
      </ThemeProvider>
    </MotionProvider>
  );
}
