import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/i18n";
import { IssueTitleSuggestion } from "./issue-title-suggestion";

const suggest = vi.hoisted(() => vi.fn());
vi.mock("@multica/core/api", () => ({ api: { suggestIssueTitle: suggest } }));
afterEach(cleanup);

function renderControl(confirm = false, body = "Fix login after a timeout") {
  let draft = "";
  const apply = vi.fn();
  const view = renderWithI18n(
    <QueryClientProvider client={new QueryClient()}>
      <IssueTitleSuggestion wsId="ws" description={body} readDescription={() => body}
        readTitle={() => draft} confirm={confirm} onApply={apply} />
    </QueryClientProvider>,
  );
  return { apply, change: (value: string) => { draft = value; }, unmount: view.unmount };
}

it("fills the new issue draft after generation", async () => {
  suggest.mockResolvedValueOnce("Restore login");
  const { apply } = renderControl();
  fireEvent.click(screen.getByRole("button", { name: "Generate title" }));
  await waitFor(() => expect(apply).toHaveBeenCalledWith("Restore login"));
});

it("offers a late result without replacing manual edits", async () => {
  const pending = Promise.withResolvers<string>();
  suggest.mockReturnValueOnce(pending.promise);
  const { apply, change } = renderControl();
  fireEvent.click(screen.getByRole("button", { name: "Generate title" }));
  change("My title");
  pending.resolve("Restore login");
  await screen.findByText("Restore login");
  expect(apply).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.queryByText("Restore login")).toBeNull();
});

it("requires confirmation on existing issues", async () => {
  suggest.mockResolvedValueOnce("Restore login");
  const { apply } = renderControl(true);
  fireEvent.click(screen.getByRole("button", { name: "Generate title" }));
  const use = await screen.findByRole("button", { name: "Use title" });
  expect(apply).not.toHaveBeenCalled();
  fireEvent.click(use);
  expect(apply).toHaveBeenCalledWith("Restore login");
});

it("preserves the draft on failure and disables generation for a blank description", async () => {
  suggest.mockRejectedValueOnce(new Error("unavailable"));
  const { apply, unmount } = renderControl();
  fireEvent.click(screen.getByRole("button", { name: "Generate title" }));
  await screen.findByRole("status");
  expect(apply).not.toHaveBeenCalled();
  unmount();
  renderControl(false, "   ");
  expect(screen.getByRole("button", { name: "Generate title" })).toBeDisabled();
});
