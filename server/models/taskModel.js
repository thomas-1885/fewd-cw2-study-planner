import { taskDB } from "../db/database.js";
import { v4 as uuidv4 } from "uuid";

const VALID_STATUS = ["not-started", "underway", "completed"];
const VALID_PRIORITY = ["low", "medium", "high"];
const MAX_YEARS_AHEAD = 5;

// ---------- Validation helpers ----------
const toISODate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

const isRealISODate = (iso) => {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};

const validateDeadline = (deadline, { allowPast = false } = {}) => {
  if (!deadline) throw new Error("Deadline is required");
  if (!isRealISODate(deadline)) throw new Error("Deadline must be a valid date (YYYY-MM-DD)");
  if (!allowPast && deadline < toISODate(new Date())) {
    throw new Error("Deadline cannot be in the past");
  }
  const max = new Date();
  max.setFullYear(max.getFullYear() + MAX_YEARS_AHEAD);
  if (deadline > toISODate(max)) {
    throw new Error(`Deadline must be within ${MAX_YEARS_AHEAD} years`);
  }
};

const validateText = (value, field, maxLength) => {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${field} is required`);
  if (value.trim().length > maxLength) {
    throw new Error(`${field} must be under ${maxLength} characters`);
  }
};

const toHours = (value) => {
  if (value === undefined || value === null || value === "") return 0;
  const hours = Number(value);
  if (Number.isNaN(hours) || hours < 0) throw new Error("Estimated hours must be 0 or more");
  return hours;
};

// ---------- CREATE ----------
export const createTask = async (task) => {
  validateText(task.title, "Title", 100);
  validateText(task.module, "Module", 60);
  validateDeadline(task.deadline);
  if (task.priority && !VALID_PRIORITY.includes(task.priority)) {
    throw new Error("Invalid priority value");
  }
  if (task.status && !VALID_STATUS.includes(task.status)) {
    throw new Error("Invalid status value");
  }

  const newTask = {
    _id: uuidv4(),
    userId: task.userId,
    title: task.title.trim(),
    description: (task.description || "").trim(),
    module: task.module.trim(),
    deadline: task.deadline,
    priority: task.priority || "medium",
    status: task.status || "not-started",
    createdAt: new Date(),
    updatedAt: new Date(),
    tags: Array.isArray(task.tags) ? task.tags : [],
    estimatedHours: toHours(task.estimatedHours),
    actualHours: 0,
    notes: task.notes || "",
  };

  return taskDB.insert(newTask);
};

// ---------- READ ----------
export const getTasksByUser = (userId, filters = {}) => {
  const query = { userId };
  if (filters.module) query.module = filters.module;
  if (filters.priority) query.priority = filters.priority;
  if (filters.status) query.status = filters.status;
  return taskDB.find(query);
};

// ---------- UPDATE ----------
export const updateTask = async (id, userId, update) => {
  const existing = await taskDB.findOne({ _id: id, userId });
  if (!existing) return null; // not found or not theirs -> route sends 404

  const changes = { ...update };
  delete changes._id;
  delete changes.userId;
  delete changes.createdAt;

  if ("title" in changes) {
    validateText(changes.title, "Title", 100);
    changes.title = changes.title.trim();
  }
  if ("module" in changes) {
    validateText(changes.module, "Module", 60);
    changes.module = changes.module.trim();
  }
  if ("deadline" in changes) {
    // An existing past deadline may stay; a CHANGED deadline can't be in the past
    validateDeadline(changes.deadline, { allowPast: changes.deadline === existing.deadline });
  }
  if (changes.priority && !VALID_PRIORITY.includes(changes.priority)) {
    throw new Error("Invalid priority value");
  }
  if (changes.status && !VALID_STATUS.includes(changes.status)) {
    throw new Error("Invalid status value");
  }
  if ("estimatedHours" in changes) changes.estimatedHours = toHours(changes.estimatedHours);

  return taskDB.update(
    { _id: id, userId },
    { $set: { ...changes, updatedAt: new Date() } },
    { returnUpdatedDocs: true }
  );
};

// ---------- DELETE ----------
export const deleteTask = (id, userId) => taskDB.remove({ _id: id, userId });

// ---------- STATUS ----------
export const updateStatus = async (id, userId, status) => {
  if (!VALID_STATUS.includes(status)) throw new Error("Invalid status value");

  return taskDB.update(
    { _id: id, userId },
    { $set: { status, updatedAt: new Date() } },
    { returnUpdatedDocs: true }
  );
};