import { todayISO, maxDateISO, isRealISODate } from "./dates";

export const PRIORITIES = ["low", "medium", "high"];
export const STATUSES = ["not-started", "underway", "completed"];
const MAX_YEARS_AHEAD = 5;

/**
 * Returns an object of error messages, e.g. { title: "Title is required." }.
 * An empty object means the task is valid.
 * originalDeadline: when editing, an existing past deadline is allowed to stay.
 */
export function validateTask(values, { originalDeadline } = {}) {
  const errors = {};
  const title = values.title.trim();
  const module = values.module.trim();

  // Title
  if (!title) errors.title = "Title is required.";
  else if (title.length > 100) errors.title = "Keep the title under 100 characters.";

  // Module
  if (!module) errors.module = "Module is required.";
  else if (module.length > 60) errors.module = "Keep the module name under 60 characters.";

  // Description
  if (values.description.length > 1000) {
    errors.description = "Keep the description under 1000 characters.";
  }

  // Deadline
  if (!values.deadline) {
    errors.deadline = "Choose a valid deadline.";
  } else if (!isRealISODate(values.deadline)) {
    errors.deadline = "That isn't a real date.";
  } else if (values.deadline < todayISO() && values.deadline !== originalDeadline) {
    errors.deadline = "The deadline can't be in the past.";
  } else if (values.deadline > maxDateISO(MAX_YEARS_AHEAD)) {
    errors.deadline = `The deadline must be within ${MAX_YEARS_AHEAD} years.`;
  }

  // Priority & status
  if (!PRIORITIES.includes(values.priority)) errors.priority = "Choose a priority.";
  if (!STATUSES.includes(values.status)) errors.status = "Choose a status.";

  // Estimated hours (optional)
  if (values.estimatedHours !== "") {
    const hours = Number(values.estimatedHours);
    if (Number.isNaN(hours) || hours < 0) errors.estimatedHours = "Hours must be 0 or more.";
    else if (hours > 500) errors.estimatedHours = "That's more than 500 hours – check the number.";
  }

  return errors;
}