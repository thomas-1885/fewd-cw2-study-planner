import { useState, useContext } from "react";
import { useNavigate, Link, Navigate } from "react-router";   // CHANGED: added Link and Navigate
import { AuthContext } from "../context/AuthContext";
import { loginUser } from "../services/api";                  // NEW: uses the request() helper from 1.1

const Login = () => {
  const { token, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");                     // NEW: error message
  const [loading, setLoading] = useState(false);              // NEW: loading state

  // NEW: if already logged in, skip the login page
  if (token) return <Navigate to="/dashboard" />;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // CHANGED: replaces the old submit function
  const handleSubmit = async (e) => {
    e.preventDefault();                                       // stop the form reloading the page
    setError("");
    if (!form.username || !form.password) {
      return setError("Enter your username and password.");
    }
    setLoading(true);
    try {
      const { token } = await loginUser(form);                // throws if login fails
      login(token, form.username);                            // only runs on success
      navigate("/dashboard");
    } catch (err) {
      setError(err.status === 401 ? "Incorrect username or password." : err.message);
    } finally {
      setLoading(false);
    }
  };

  // CHANGED: a real <form> with labels, error message and loading button
  return (
    <div>
      <h1>Log in</h1>

      <form onSubmit={handleSubmit} noValidate>
        {error && <p role="alert" style={{ color: "red" }}>{error}</p>}

        <label htmlFor="username">Username</label>
        <input id="username" name="username" value={form.username}
               onChange={handleChange} autoComplete="username" />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password}
               onChange={handleChange} autoComplete="current-password" />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p>
        Don’t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;