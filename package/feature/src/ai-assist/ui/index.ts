import type { AiSuggestion } from "../types/index.js";

export function createAiSuggestionReviewView(suggestions: readonly AiSuggestion[]) {
  return {
    pending: suggestions.filter((suggestion) => suggestion.status === "pending").length,
    accepted: suggestions.filter((suggestion) => suggestion.status === "accepted").length
  };
}
