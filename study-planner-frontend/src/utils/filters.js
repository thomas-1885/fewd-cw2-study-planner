import { todayISO, addDaysISO } from "./dates";

// What every filter is set to when nothing is filtered
export const DEFAULT_FILTERS = {
  q: "",
  module: "all",
  status: "all",
  priority: "all",
  due: "all",
  from: "",
  to: "",
  sort: "deadline",
};

// Every word typed must appear somewhere in the task (case-insensitive)
export function matchesSearch(task, query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = [task.title, task.description, task.module, task.notes, ...(task.tags || [])]
    .join(" ")
    .toLowerCase();
  return terms.every((term) => text.includes(term));
}

export function matchesDeadline(task, { due, from, to }) {
  const d = task.deadline;
  const today = todayISO();
  switch (due) {
    case "overdue":
      return Boolean(d) && d < today && task.status !== "completed";
    case "today":
      return d === today;
    case "week":
      return Boolean(d) && d >= today && d <= addDaysISO(7);
    case "month":
      return Boolean(d) && d >= today && d <= addDaysISO(30);
    case "custom":
      return Boolean(d) && (!from || d >= from) && (!to || d <= to);
    default:
      return true;
  }
}

export function filterTasks(tasks, filters) {
  return tasks.filter(
    (t) =>
      matchesSearch(t, filters.q) &&
      (filters.module === "all" || t.module === filters.module) &&
      (filters.status === "all" || t.status === filters.status) &&
      (filters.priority === "all" || t.priority === filters.priority) &&
      matchesDeadline(t, filters)
  );
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
const byDeadline = (a, b) =>
  (a.deadline || "9999-12-31").localeCompare(b.deadline || "9999-12-31");

export function sortTasks(tasks, sort) {
  const list = [...tasks]; // never sort the original array in place
  switch (sort) {
    case "priority":
      return list.sort(
        (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || byDeadline(a, b)
      );
    case "title":
      return list.sort((a, b) => a.title.localeCompare(b.title));
    case "newest":
      return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    default:
      return list.sort(byDeadline);
  }
}