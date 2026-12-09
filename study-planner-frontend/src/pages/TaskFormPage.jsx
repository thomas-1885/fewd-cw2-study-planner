import { useMemo, useState } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router";
import { useTasks } from "../context/TasksContext";
import TaskForm from "../components/tasks/TaskForm";
import ConfirmDialog from "../components/ui/ConfirmDialog";

const TaskFormPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { tasks, loading, addTask, editTask, removeTask } = useTasks();

  const [confirmOpen, setConfirmOpen] = useState(false); // NEW
  const [deleting, setDeleting] = useState(false);        // NEW
  const [deleteError, setDeleteError] = useState("");     // NEW

  const isEdit = Boolean(id);
  const task = isEdit ? tasks.find((t) => t._id === id) : null;

  const modules = useMemo(
    () => [...new Set(tasks.map((t) => t.module).filter(Boolean))].sort(),
    [tasks]
  );

  if (isEdit && loading) return <p>Loading task…</p>;

  // NEW: while deleting, the task vanishes from the list – don't flash "not found"
  if (isEdit && !task && deleting) return <p>Deleting…</p>;

  if (isEdit && !task) {
    return (
      <div className="card empty">
        <h1>Task not found</h1>
        <p>It may have been deleted, or the link is wrong.</p>
        <Link to="/tasks" className="btn btn-primary">Back to tasks</Link>
      </div>
    );
  }

  const initialValues = task
    ? {
        title: task.title ?? "",
        module: task.module ?? "",
        description: task.description ?? "",
        deadline: task.deadline ?? "",
        priority: task.priority ?? "medium",
        status: task.status ?? "not-started",
        estimatedHours: task.estimatedHours ?? "",
      }
    : {
        title: "",
        module: "",
        description: "",
        deadline: searchParams.get("date") || "",
        priority: "medium",
        status: "not-started",
        estimatedHours: "",
      };

  const handleSubmit = async (values) => {
    if (isEdit) await editTask(id, values);
    else await addTask(values);
    navigate("/tasks", { state: { message: isEdit ? "Task updated" : "Task created" } });
  };

  // NEW
  const handleDelete = async () => {
    const title = task.title;
    setConfirmOpen(false);
    setDeleting(true);
    setDeleteError("");
    try {
      await removeTask(id);
      navigate("/tasks", { state: { message: `Deleted "${title}"` } });
    } catch (err) {
      setDeleting(false); // the task has been restored by TasksContext
      setDeleteError(`Couldn't delete this task: ${err.message}`);
    }
  };

  return (
    <>
      <h1>{isEdit ? "Edit task" : "New task"}</h1>

      {deleteError && <p className="form-error" role="alert">{deleteError}</p>}

      <TaskForm
        key={task?._id ?? "new"}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
        submitLabel={isEdit ? "Save changes" : "Create task"}
        isEdit={isEdit}
        modules={modules}
      />

      {/* NEW: delete option, only when editing */}
      {isEdit && (
        <section className="card danger-zone">
          <div>
            <h2>Delete this task</h2>
            <p className="muted">This permanently removes the task.</p>
          </div>
          <button className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
            Delete task
          </button>
        </section>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete task?"
        message={task ? `"${task.title}" will be permanently deleted. This can't be undone.` : ""}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
};

export default TaskFormPage;