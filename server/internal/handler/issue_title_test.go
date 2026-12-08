package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/multica-ai/multica/server/pkg/llm"
)

func TestSuggestIssueTitle(t *testing.T) {
	for _, tc := range []struct {
		name, description, completion, wantTitle string
		configured                               bool
		wantStatus                               int
	}{
		{"English", "Fix the login redirect", "Title: Fix login redirect.", "Fix login redirect", true, 200},
		{"Chinese", "修复登录后的跳转", "标题：修复登录跳转。", "修复登录跳转", true, 200},
		{"blank description", " ", "", "", false, 400},
		{"no model", "Fix login", "", "", false, 503},
		{"empty completion", "Fix login", "  ", "", true, 502},
	} {
		t.Run(tc.name, func(t *testing.T) {
			h := &Handler{}
			if tc.configured {
				srv := stubLLMCompletion(t, http.StatusOK, tc.completion)
				h.LLM = llm.New(llm.Config{APIKey: "test", BaseURL: srv.URL})
			}
			req := httptest.NewRequest(http.MethodPost, "/api/issues/suggest-title", strings.NewReader(`{"description":`+jsonString(tc.description)+`}`))
			w := httptest.NewRecorder()
			h.SuggestIssueTitle(w, req)
			if w.Code != tc.wantStatus {
				t.Fatalf("status = %d; want %d", w.Code, tc.wantStatus)
			}
			if tc.wantTitle != "" {
				var response struct{ Title string }
				if err := json.Unmarshal(w.Body.Bytes(), &response); err != nil || response.Title != tc.wantTitle {
					t.Fatalf("title = %q, err = %v; want %q", response.Title, err, tc.wantTitle)
				}
			}
		})
	}
}
