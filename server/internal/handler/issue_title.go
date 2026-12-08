package handler

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
)

const issueTitlePrompt = "Write one short, specific issue title summarizing the requested change or problem in the description. Use the same language as the description. Return only the title without labels, quotation marks or trailing punctuation."

// SuggestIssueTitle works on an unsaved description. Applying the suggestion
// goes through the ordinary issue create or revision-checked update.
func (h *Handler) SuggestIssueTitle(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Description string `json:"description"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid description")
		return
	}
	description := strings.TrimSpace(req.Description)
	if description == "" {
		writeError(w, http.StatusBadRequest, "description is required")
		return
	}
	if h.LLM == nil || !h.LLM.Enabled() {
		writeError(w, http.StatusServiceUnavailable, "title generation is unavailable")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), chatTitleGenTimeout)
	defer cancel()
	raw, err := h.LLM.GenerateText(ctx, "", issueTitlePrompt, description)
	title := sanitizeChatTitle(raw)
	if err != nil || title == "" {
		writeError(w, http.StatusBadGateway, "could not generate a title")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"title": title})
}
