import { useState } from "react";
import { validateTask, PRIORITIES, STATUSES } from "../../utils/validation";
import { todayISO, maxDateISO } from "../../utils/dates";

const STATUS_LABELS = {
  "not-started": "Not started",
  underway: "Underway",
  completed: "Completed",
};

const TaskForm = ({ initialValues, onSubmit, onCancel, submitLabel, isEdit = false, modules = [] }) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  const validationOptions = { originalDeadline: isEdit ? initialValues.deadline : undefined };

  const handleChange = (e) => {
    const next = { ...values, [e.target.name]: e.target.value };
    setValues(next);
    // After the first submit attempt, re-check as the user fixes things
    if (submitted) setErrors(validateTask(next, validationOptions));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError("");

    const found = validateTask(values, validationOptions);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Move focus to the first field with a problem
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        module: values.module.trim(),
        description: values.description.trim(),
        estimatedHours: values.estimatedHours === "" ? 0 : Number(values.estimatedHours),
      });
    } catch (err) {
      setServerError(err.message || "Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  // Helper so every field gets the same label / error / accessibility wiring
  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  const errorFor = (name) =>
    errors[name] && (
      <p id={`${name}-error`} className="field-error">{errors[name]}</p>
    );

  return (
    <form className="card task-form" onSubmit={handleSubmit} noValidate>
      {serverError && <p role="alert" className="form-error">{serverError}</p>}

      <div className="field">
        <label htmlFor="title">Title *</label>
        <input {...fieldProps("title")} maxLength={100} placeholder="e.g. Write lab report" />
        {errorFor("title")}
      </div>

      <div className="field">
        <label htmlFor="module">Module *</label>
        <input {...fieldProps("module")} list="module-options" maxLength={60}
               placeholder="Pick one or type a new module" />
        <datalist id="module-options">
          {modules.map((m) => <option key={m} value={m} />)}
        </datalist>
        {errorFor("module")}
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea {...fieldProps("description")} rows={4} maxLength={1000} />
        {errorFor("description")}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="deadline">Deadline *</label>
          <input {...fieldProps("deadline")} type="date"
                 min={isEdit ? undefined : todayISO()} max={maxDateISO()} />
          {errorFor("deadline")}
        </div>

        <div className="field">
          <label htmlFor="priority">Priority *</label>
          <select {...fieldProps("priority")}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
          {errorFor("priority")}
        </div>
      </div>

      <div className="field-row">
        {isEdit && (
          <div className="field">
            <label htmlFor="status">Status</label>
            <select {...fieldProps("status")}>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
            {errorFor("status")}
          </div>
        )}

        <div className="field">
          <label htmlFor="estimatedHours">Estimated hours</label>
          <input {...fieldProps("estimatedHours")} type="number" min="0" step="0.5" />
          {errorFor("estimatedHours")}
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;