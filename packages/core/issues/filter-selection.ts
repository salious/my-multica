import type { FilterSnapshot } from "./stores/view-store";
import { NEGATABLE_FILTER_DIMENSIONS, type NegatableFilterDimension } from "./stores/filter-tree";

/** Whether a negatable dimension has anything selected. */
export function filterDimensionHasSelection(
  state: Omit<FilterSnapshot, "negatedFilters" | "propertyFilters" | "advancedFilter">,
  dimension: NegatableFilterDimension,
): boolean {
  switch (dimension) {
    case "status":
      return state.statusFilters.length > 0;
    case "priority":
      return state.priorityFilters.length > 0;
    case "assignee":
      return state.assigneeFilters.length > 0 || state.includeNoAssignee;
    case "creator":
      return state.creatorFilters.length > 0;
    case "project":
      return state.projectFilters.length > 0 || state.includeNoProject;
    case "projectStatus":
      return state.projectStatusFilters.length > 0;
    case "label":
      return state.labelFilters.length > 0;
    case "relation":
      return state.relationFilters.length > 0;
    case "dueDate":
      return state.dueDateFilters.length > 0;
  }
}

/**
 * The negations that actually change the result, in canonical order. "Is
 * not" on a dimension with nothing selected is a UI state, not a filter.
 */
export function effectiveNegatedFilters(
  state: Omit<FilterSnapshot, "propertyFilters" | "advancedFilter">,
): NegatableFilterDimension[] {
  const negated = new Set(state.negatedFilters);
  return NEGATABLE_FILTER_DIMENSIONS.filter(
    (dimension) => negated.has(dimension) && filterDimensionHasSelection(state, dimension),
  );
}
