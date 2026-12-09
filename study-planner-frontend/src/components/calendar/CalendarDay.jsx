import { Link, useNavigate } from "react-router";
import { STATUS_OPTIONS } from "../tasks/StatusSelect";

const MAX_VISIBLE = 3;
const STATUS_LABELS = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));

// One task, shown as a small coloured link (also used by the mobile agenda)
export const TaskChip = ({ task, today }) => {
  const overdue = task.status !== "completed" && task.deadline < today;
  return (
    <Link
      to={`/tasks/${task._id}/edit`}
      className={`cal-chip priority-${task.priority} cal-status-${task.status} ${
        overdue ? "cal-overdue" : ""
      }`}
      title={`${task.title} – ${task.module} (${task.priority} priority, ${STATUS_LABELS[task.status]})`}
    >
      {task.status === "completed" && "✓ "}
      {task.title}
    </Link>
  );
};

const CalendarDay = ({ date, iso, tasks, isToday, isOutside, isPast, today }) => {
  const navigate = useNavigate();
  const visible = tasks.slice(0, MAX_VISIBLE);
  const hiddenCount = tasks.length - visible.length;
  const longLabel = date.toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <div
      role="group"
      aria-label={`${longLabel}, ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
      className={`calendar-day ${isToday ? "is-today" : ""} ${isOutside ? "is-outside" : ""}`}
    >
      <div className="calendar-day-header">
        <span className="calendar-date">{date.getDate()}</span>
        {/* Only today and future days can have new tasks (past deadlines aren't allowed) */}
        {!isPast && (
          <button
            type="button"
            className="calendar-add"
            aria-label={`Add task due ${longLabel}`}
            onClick={() => navigate(`/tasks/new?date=${iso}`)}
          >
            +
          </button>
        )}
      </div>

      <div className="calendar-day-tasks">
        {visible.map((t) => <TaskChip key={t._id} task={t} today={today} />)}
        {hiddenCount > 0 && (
          // Reuses the Tasks page filters: shows every task due on this day
          <Link className="calendar-more" to={`/tasks?due=custom&from=${iso}&to=${iso}`}>
            +{hiddenCount} more
          </Link>
        )}
      </div>
    </div>
  );
};

export default CalendarDay;