import App from "./App";
import { renderApp } from "./render-app";
import { launchWorkspaceSlug } from "./platform/workspace-windows";
import { useTabStore } from "./stores/tab-store";

const launchSlug = launchWorkspaceSlug();
if (launchSlug) useTabStore.getState().switchWorkspace(launchSlug);
renderApp(<App />);
