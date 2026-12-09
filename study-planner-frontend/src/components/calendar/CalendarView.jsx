import { useMemo, useState } from "react";
import CalendarDay, { TaskChip } from "./CalendarDay";
import { getMonthGrid, toISODate, todayISO, formatDate } from "../../utils/dates";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

const CalendarView = ({ tasks }) => {
  const now = new Date();
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const today = todayISO();

  // Group tasks by deadline ONCE: { "2026-12-10": [task, task], ... }
  // Each day then looks up its tasks directly instead of filtering the whole list 42 times.
  const tasksByDate = useMemo(() => {
    const map = {};
    for (const task of tasks) {
      if (!task.deadline) continue;
      (map[task.deadline] ??= []).push(task);
    }
    for (const date in map) {
      map[date].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    }
    return map;
  }, [tasks]);

  const days = useMemo(() => getMonthGrid(view.year, view.month), [view]);

  const title = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(
    new Date(view.year, view.month, 1)
  );

  // new Date() handles the year change automatically (December + 1 = January next year)
  const changeMonth = (delta) =>
    setView(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToToday = () => setView({ year: now.getFullYear(), month: now.getMonth() });

  // For the mobile agenda: dates in this month that have tasks
  const monthPrefix = `${view.year}-${String(view.month + 1).padStart(2, "0")}`;
  const agendaDates = Object.keys(tasksByDate)
    .filter((date) => date.startsWith(monthPrefix))
    .sort();

  return (
    <section className="card calendar" aria-label={`Calendar for ${title}`}>
      <div className="calendar-header">
        <h2 aria-live="polite">{title}</h2>
        <div className="calendar-nav">
          <button className="btn" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
          <button className="btn" onClick={goToToday}>Today</button>
          <button className="btn" onClick={() => changeMonth(1)} aria-label="Next month">›</button>
        </div>
      </div>

      {/* Desktop / tablet: month grid */}
      <div className="calendar-grid">
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-weekday" aria-hidden="true">{day}</div>
        ))}
        {days.map((date) => {
          const iso = toISODate(date);
          return (
            <CalendarDay
              key={iso}
              date={date}
              iso={iso}
              tasks={tasksByDate[iso] || []}
              isToday={iso === today}
              isOutside={date.getMonth() !== view.month}
              isPast={iso < today}
              today={today}
            />
          );
        })}
      </div>

      {/* Mobile: agenda list (a 7-column grid is too cramped on a phone) */}
      <div className="calendar-agenda">
        {agendaDates.length === 0 ? (
          <p className="muted">No tasks due in {title}.</p>
        ) : (
          agendaDates.map((iso) => (
            <div key={iso} className="agenda-day">
              <h3 className={iso === today ? "is-today" : ""}>
                {formatDate(iso)}{iso === today && " · Today"}
              </h3>
              <ul className="plain-list">
                {tasksByDate[iso].map((t) => (
                  <li key={t._id}><TaskChip task={t} today={today} /></li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CalendarView;