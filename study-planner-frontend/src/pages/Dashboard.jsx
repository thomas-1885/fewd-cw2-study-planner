import { useMemo } from "react";
import { Link } from "react-router";
import { useTasks } from "../context/TasksContext";
import { todayISO, addDaysISO, formatDate, daysUntil } from "../utils/dates";

const Dashboard = () => {
  const { tasks, loading, error, loadTasks } = useTasks();

  // Derived data: calculated from tasks, never stored separately
  const stats = useMemo(() => {
    const today = todayISO();
    const weekEnd = addDaysISO(7);
    const open = tasks.filter((t) => t.status !== "completed");
    const completed = tasks.length - open.length;

    const upcoming = open
      .filter((t) => t.deadline && t.deadline >= today)
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 5);

    // { "Web Development": { total: 3, done: 1 }, ... }
    const modules = {};
    tasks.forEach((t) => {
      modules[t.module] ??= { total: 0, done: 0 };
      modules[t.module].total++;
      if (t.status === "completed") modules[t.module].done++;
    });

    return {
      overdue: open.filter((t) => t.deadline && t.deadline < today).length,
      dueThisWeek: open.filter((t) => t.deadline >= today && t.deadline <= weekEnd).length,
      underway: tasks.filter((t) => t.status === "underway").length,
      percentDone: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
      upcoming,
      modules,
    };
  }, [tasks]);

  if (loading) return <p>Loading your tasks…</p>;

  if (error) {
    return (
      <div className="card">
        <p className="error">{error}</p>
        <button className="btn" onClick={loadTasks}>Retry</button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card empty">
        <h2>No tasks yet</h2>
        <p>Add your first study task to get started.</p>
        <Link to="/tasks/new" className="btn btn-primary">+ New task</Link>
      </div>
    );
  }

  return (
    <>
      <h1>Dashboard</h1>

      <section className="stat-grid">
        <div className="card stat stat-danger">
          <span className="stat-value">{stats.overdue}</span>
          <span className="stat-label">Overdue</span>
        </div>
        <div className="card stat">
          <span className="stat-value">{stats.dueThisWeek}</span>
          <span className="stat-label">Due in the next 7 days</span>
        </div>
        <div className="card stat">
          <span className="stat-value">{stats.underway}</span>
          <span className="stat-label">Underway</span>
        </div>
        <div className="card stat">
          <span className="stat-value">{stats.percentDone}%</span>
          <span className="stat-label">Completed</span>
        </div>
      </section>

      <div className="two-col">
        <section className="card">
          <h2>Upcoming deadlines</h2>
          {stats.upcoming.length === 0 ? (
            <p className="muted">Nothing due</p>
          ) : (
            <ul className="plain-list">
              {stats.upcoming.map((t) => {
                const days = daysUntil(t.deadline);
                return (
                  <li key={t._id}>
                    <Link to={`/tasks/${t._id}/edit`}>{t.title}</Link>
                    <span className="muted">
                      {" "}· {t.module} · {formatDate(t.deadline)} (
                      {days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`})
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>Progress by module</h2>
          <ul className="plain-list">
            {Object.entries(stats.modules).map(([name, { total, done }]) => (
              <li key={name}>
                <div className="progress-label">
                  <span>{name}</span>
                  <span className="muted">{done}/{total}</span>
                </div>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label={`${name} progress`}
                  aria-valuenow={Math.round((done / total) * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="progress-bar" style={{ width: `${(done / total) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
};

export default Dashboard;