import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { DEFAULT_FILTERS, filterTasks, sortTasks } from "../utils/filters";

export function useTaskFilters(tasks) {
  const [params, setParams] = useSearchParams();

  // Read the current filters from the URL, falling back to defaults
  const filters = useMemo(() => {
    const result = {};
    for (const key in DEFAULT_FILTERS) result[key] = params.get(key) ?? DEFAULT_FILTERS[key];
    return result;
  }, [params]);

  // A custom range where "from" is after "to" is illogical – flag it
  const rangeError =
    filters.due === "custom" && filters.from && filters.to && filters.from > filters.to
      ? "The 'from' date must be on or before the 'to' date."
      : "";

  // Derived data: recalculated only when tasks or filters change
  const filtered = useMemo(
    () => (rangeError ? [] : sortTasks(filterTasks(tasks, filters), filters.sort)),
    [tasks, filters, rangeError]
  );

  const setFilter = (key, value) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        // Keep the URL tidy: default values are removed rather than stored
        if (!value || value === DEFAULT_FILTERS[key]) next.delete(key);
        else next.set(key, value);
        if (key === "due" && value !== "custom") {
          next.delete("from");
          next.delete("to");
        }
        return next;
      },
      { replace: true } // don't add a history entry for every keystroke
    );
  };

  // Clear every filter but keep the chosen sort order
  const clearAll = () =>
    setParams(filters.sort !== "deadline" ? { sort: filters.sort } : {}, { replace: true });

  return { filters, filtered, setFilter, clearAll, rangeError };
}