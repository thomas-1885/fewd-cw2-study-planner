import { useMemo, useState } from "react";
import { useLocation, Link } from "react-router";
import { useTasks } from "../context/TasksContext";
import { useTaskFilters } from "../hooks/useTaskFilters";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Highlight from "../components/ui/Highlight";
import StatusSelect from "../components/tasks/StatusSelect";
import TaskFilters from "../components/tasks/TaskFilters";
import { todayISO } from "../utils/dates";

const TasksPage = () => {
  const { tasks, loading, removeTask, changeStatus } = useTasks();
  const { filters, filtered, setFilter, clearAll, rangeError } = useTaskFilters(tasks); // NEW
  const location = useLocation();

  const [message, setMessage] = useState(location.state?.message || "");
  const [error, setError] = useState("");
  const [taskToDelete, setTaskToDelete] = useState(null);

  // NEW: module options come from the user's own tasks
  const modules = useMemo(
    () => [...new Set(tasks.map((t) => t.module).filter(Boolean))].sort(),
    [tasks]
  );

  const today = todayISO();
  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const percentDone = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleStatusChange = async (task, status) => {
    setError("");
    try {
      await changeStatus(task._id, status);
    } catch (err) {
      setError(`Couldn't update "${task.title}": ${err.message}`);
    }
  };

  const confirmDelete = async () => {
    const task = taskToDelete;
    setTaskToDelete(null);
    setError("");
    try {
      await removeTask(task._id);
      setMessage(`Deleted "${task.title}"`);
    } catch (err) {
      setMessage("");
      setError(`Couldn't delete "${task.title}": ${err.message}`);
    }
  };

  if (loading) return <p>Loading…</p>;

  if (tasks.length === 0) {
    return (
      <>
        <h1>Tasks</h1>
        {message && <p className="flash" role="status">✓ {message}</p>}
        <div className="card empty">
          <p>No tasks yet – add your first one.</p>
          <Link to="/tasks/new" className="btn btn-primary">+ New task</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Tasks</h1>

      {message && <p className="flash" role="status">✓ {message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="card progress-summary">
        <div className="progress-label">
          <span>{completedCount} of {tasks.length} tasks completed</span>
          <span className="muted">{percentDone}%</span>
        </div>
        <div className="progress" role="progressbar" aria-label="Overall progress"
             aria-valuenow={percentDone} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-bar" style={{ width: `${percentDone}%` }} />
        </div>
      </div>

      {/* NEW */}
      <TaskFilters
        filters={filters}
        setFilter={setFilter}
        clearAll={clearAll}
        modules={modules}
        rangeError={rangeError}
        resultCount={filtered.length}
        totalCount={tasks.length}
      />

      {filtered.length === 0 ? (
        <div className="card empty">
          <p>{rangeError ? "Fix the date range to see results." : "No tasks match your filters."}</p>
          <button className="btn" onClick={clearAll}>Clear filters</button>
        </div>
      ) : (
        <ul className="plain-list">
          {filtered.map((t) => {
            const isOverdue = t.status !== "completed" && t.deadline && t.deadline < today;
            return (
              <li key={t._id}
                  className={`card task-row status-row-${t.status} ${isOverdue ? "overdue" : ""}`}>
                <div className="task-row-main">
                  <strong className="task-title">
                    <Highlight text={t.title} query={filters.q} />
                  </strong>
                  <span className="muted">
                    <Highlight text={t.module} query={filters.q} /> · {t.priority} · due {t.deadline}
                    {isOverdue && <span className="overdue-label"> · Overdue</span>}
                  </span>
                </div>

                <StatusSelect
                  taskId={t._id}
                  value={t.status}
                  onChange={(status) => handleStatusChange(t, status)}
                  label={`Status of ${t.title}`}
                />

                <span className="task-row-actions">
                  <Link to={`/tasks/${t._id}/edit`} className="btn">Edit</Link>
                  <button className="btn btn-danger-outline"
                          onClick={() => setTaskToDelete(t)}
                          aria-label={`Delete ${t.title}`}>
                    Delete
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete task?"
        message={taskToDelete
          ? `"${taskToDelete.title}" will be permanently deleted. This can't be undone.`
          : ""}
        onConfirm={confirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </>
  );
};

export default TasksPage;