import { createContext, useContext, useEffect, useReducer } from "react";
import { AuthContext } from "./AuthContext";
import * as api from "../services/api";

export const TasksContext = createContext();

const initialState = { tasks: [], loading: true, error: null };

// Every change to the task list happens here, in one place
function tasksReducer(state, action) {
  switch (action.type) {
    case "LOAD_START":
      return { ...state, loading: true, error: null };
    case "LOAD_SUCCESS":
      return { tasks: action.tasks, loading: false, error: null };
    case "LOAD_ERROR":
      return { ...state, loading: false, error: action.error };
    case "ADD":
      return { ...state, tasks: [...state.tasks, action.task] };
    case "UPDATE":
      return {
        ...state,
        tasks: state.tasks.map((t) => (t._id === action.task._id ? action.task : t)),
      };
    case "DELETE":
      return { ...state, tasks: state.tasks.filter((t) => t._id !== action.id) };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export const TasksProvider = ({ children }) => {
  const { token, logout } = useContext(AuthContext);
  const [state, dispatch] = useReducer(tasksReducer, initialState);

  // If the login has expired, log out; otherwise pass the error to the page
  const handleError = (err) => {
    if (err.status === 401) logout();
    throw err;
  };

  const loadTasks = async () => {
    dispatch({ type: "LOAD_START" });
    try {
      const tasks = await api.getTasks(token);
      dispatch({ type: "LOAD_SUCCESS", tasks });
    } catch (err) {
      if (err.status === 401) return logout();
      dispatch({ type: "LOAD_ERROR", error: err.message });
    }
  };

  // Load tasks when the user logs in; clear them when they log out
  useEffect(() => {
    if (token) loadTasks();
    else dispatch({ type: "RESET" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const addTask = async (task) => {
    try {
      const created = await api.createTask(token, task);
      dispatch({ type: "ADD", task: created });
      return created;
    } catch (err) {
      handleError(err);
    }
  };

  const editTask = async (id, changes) => {
    try {
      const updated = await api.updateTask(token, id, changes);
      dispatch({ type: "UPDATE", task: updated });
      return updated;
    } catch (err) {
      handleError(err);
    }
  };

  // Optimistic: remove from the screen first, put it back if the server fails
  const removeTask = async (id) => {
    const original = state.tasks.find((t) => t._id === id);
    dispatch({ type: "DELETE", id });
    try {
      await api.deleteTask(token, id);
    } catch (err) {
      if (original) dispatch({ type: "ADD", task: original });
      handleError(err);
    }
  };

  // Optimistic: show the new status first, roll back if the server fails
  const changeStatus = async (id, status) => {
    const original = state.tasks.find((t) => t._id === id);
    if (!original) return;
    dispatch({ type: "UPDATE", task: { ...original, status } });
    try {
      const updated = await api.updateTaskStatus(token, id, status);
      dispatch({ type: "UPDATE", task: updated });
    } catch (err) {
      dispatch({ type: "UPDATE", task: original });
      handleError(err);
    }
  };

  return (
    <TasksContext.Provider
      value={{ ...state, loadTasks, addTask, editTask, removeTask, changeStatus }}
    >
      {children}
    </TasksContext.Provider>
  );
};

// Shortcut so pages can write: const { tasks } = useTasks();
export const useTasks = () => useContext(TasksContext);