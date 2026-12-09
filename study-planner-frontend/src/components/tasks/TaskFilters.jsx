import { useEffect, useRef, useState } from "react";
import { STATUS_OPTIONS } from "./StatusSelect";
import { DEFAULT_FILTERS } from "../../utils/filters";

const DUE_OPTIONS = [
  ["all", "Any time"],
  ["overdue", "Overdue"],
  ["today", "Due today"],
  ["week", "Next 7 days"],
  ["month", "Next 30 days"],
  ["custom", "Custom range…"],
];
const SORT_OPTIONS = [
  ["deadline", "Deadline (soonest)"],
  ["priority", "Priority (high first)"],
  ["title", "Title (A–Z)"],
  ["newest", "Newest first"],
];
const DUE_LABELS = Object.fromEntries(DUE_OPTIONS);
const STATUS_LABELS = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));

const TaskFilters = ({ filters, setFilter, clearAll, modules, rangeError, resultCount, totalCount }) => {
  const [searchText, setSearchText] = useState(filters.q);
  const lastSent = useRef(filters.q); // the search value last written to the URL
  const searchRef = useRef(null);
  const [panelOpen, setPanelOpen] = useState(false); // mobile only

  // If the search is changed elsewhere (e.g. "Clear all"), update the box
  useEffect(() => {
    if (filters.q !== lastSent.current) {
      lastSent.current = filters.q;
      setSearchText(filters.q);
    }
  }, [filters.q]);

  // Debounce: only update the URL 250ms after the user stops typing
  useEffect(() => {
    if (searchText === lastSent.current) return;
    const timer = setTimeout(() => {
      lastSent.current = searchText;
      setFilter("q", searchText);
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  // Keyboard shortcut: press "/" to jump to the search box
  useEffect(() => {
    const onKeyDown = (e) => {
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Removable chips for each active filter
  const chips = [];
  if (filters.q) chips.push({ key: "q", label: `Search: "${filters.q}"` });
  if (filters.module !== "all") chips.push({ key: "module", label: `Module: ${filters.module}` });
  if (filters.status !== "all") chips.push({ key: "status", label: `Status: ${STATUS_LABELS[filters.status]}` });
  if (filters.priority !== "all") chips.push({ key: "priority", label: `Priority: ${filters.priority}` });
  if (filters.due !== "all") {
    chips.push({
      key: "due",
      label:
        filters.due === "custom"
          ? `Due: ${filters.from || "…"} → ${filters.to || "…"}`
          : `Due: ${DUE_LABELS[filters.due]}`,
    });
  }

  return (
    <section className="card filters" aria-label="Search and filter tasks">
      <div className="filters-top">
        <div className="search-box">
          <label htmlFor="task-search" className="sr-only">Search tasks</label>
          <input
            id="task-search"
            ref={searchRef}
            type="search"
            placeholder="Search title, description, modules)"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {searchText && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => {
                setSearchText("");
                lastSent.current = "";
                setFilter("q", "");
                searchRef.current?.focus();
              }}
            >
              ×
            </button>
          )}
        </div>

        <button
          type="button"
          className="btn filters-toggle"
          aria-expanded={panelOpen}
          aria-controls="filters-panel"
          onClick={() => setPanelOpen(!panelOpen)}
        >
          Filters{chips.length > 0 ? ` (${chips.length})` : ""}
        </button>
      </div>

      <div id="filters-panel" className={`filters-panel ${panelOpen ? "open" : ""}`}>
        <div className="filter-group">
          <span className="filter-label" id="status-filter-label">Status</span>
          <div className="chip-group" role="group" aria-labelledby="status-filter-label">
            {[{ value: "all", label: "All" }, ...STATUS_OPTIONS].map((o) => (
              <button
                key={o.value}
                type="button"
                className={`chip ${filters.status === o.value ? "active" : ""}`}
                aria-pressed={filters.status === o.value}
                onClick={() => setFilter("status", o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <div className="field">
            <label htmlFor="filter-module">Module</label>
            <select id="filter-module" value={filters.module}
                    onChange={(e) => setFilter("module", e.target.value)}>
              <option value="all">All modules</option>
              {modules.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-priority">Priority</label>
            <select id="filter-priority" value={filters.priority}
                    onChange={(e) => setFilter("priority", e.target.value)}>
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-due">Deadline</label>
            <select id="filter-due" value={filters.due}
                    onChange={(e) => setFilter("due", e.target.value)}>
              {DUE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-sort">Sort by</label>
            <select id="filter-sort" value={filters.sort}
                    onChange={(e) => setFilter("sort", e.target.value)}>
              {SORT_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>

        {filters.due === "custom" && (
          <>
            <div className="filter-row">
              <div className="field">
                <label htmlFor="filter-from">From</label>
                <input id="filter-from" type="date" value={filters.from}
                       aria-invalid={Boolean(rangeError)}
                       onChange={(e) => setFilter("from", e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="filter-to">To</label>
                <input id="filter-to" type="date" value={filters.to}
                       aria-invalid={Boolean(rangeError)}
                       onChange={(e) => setFilter("to", e.target.value)} />
              </div>
            </div>
            {rangeError && <p className="field-error" role="alert">{rangeError}</p>}
          </>
        )}
      </div>

      <div className="filters-footer">
        <p className="muted result-count" aria-live="polite">
          Showing {resultCount} of {totalCount} {totalCount === 1 ? "task" : "tasks"}
        </p>

        {chips.length > 0 && (
          <div className="active-chips">
            {chips.map((chip) => (
              <span key={chip.key} className="chip active">
                {chip.label}
                <button
                  type="button"
                  className="chip-remove"
                  aria-label={`Remove filter ${chip.label}`}
                  onClick={() => setFilter(chip.key, DEFAULT_FILTERS[chip.key])}
                >
                  ×
                </button>
              </span>
            ))}
            <button type="button" className="btn-link" onClick={clearAll}>Clear all</button>
          </div>
        )}
      </div>
    </section>
  );
};

export default TaskFilters;