import { useMemo } from "react";
import { useTasks } from "../context/TasksContext";
import { useTaskFilters } from "../hooks/useTaskFilters";
import TaskFilters from "../components/tasks/TaskFilters";
import CalendarView from "../components/calendar/CalendarView";

const CalendarPage = () => {
  const { tasks, loading } = useTasks();
  // Same hook as the Tasks page, so search and filters work on the calendar too
  const { filters, filtered, setFilter, clearAll, rangeError } = useTaskFilters(tasks);

  const modules = useMemo(
    () => [...new Set(tasks.map((t) => t.module).filter(Boolean))].sort(),
    [tasks]
  );

  if (loading) return <p>Loading…</p>;

  return (
    <>
      <h1>Calendar</h1>
      <TaskFilters
        filters={filters}
        setFilter={setFilter}
        clearAll={clearAll}
        modules={modules}
        rangeError={rangeError}
        resultCount={filtered.length}
        totalCount={tasks.length}
      />
      <CalendarView tasks={filtered} />
    </>
  );
};

export default CalendarPage;