import { useState, useContext } from "react";
import { useNavigate, Link, Navigate } from "react-router";   // CHANGED
import { AuthContext } from "../context/AuthContext";          // NEW
import { registerUser, loginUser } from "../services/api";     // NEW

// NEW: client-side validation rules
const validate = ({ username, password, confirm }) => {
  const errors = {};
  if (username.trim().length < 3) errors.username = "Username must be at least 3 characters.";
  if (password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (confirm !== password) errors.confirm = "Passwords don't match.";
  return errors;
};

const Register = () => {
  const { token, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", password: "", confirm: "" }); // CHANGED: added confirm
  const [errors, setErrors] = useState({});        // NEW: one error per field
  const [serverError, setServerError] = useState(""); // CHANGED: was "error"
  const [loading, setLoading] = useState(false);   // NEW

  if (token) return <Navigate to="/dashboard" />;  // NEW: already logged in

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // CHANGED: replaces the old submit function
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;     // stop if any field is invalid

    setLoading(true);
    try {
      const credentials = { username: form.username.trim(), password: form.password };
      await registerUser(credentials);
      const { token } = await loginUser(credentials); // NEW: log in automatically
      login(token, credentials.username);
      navigate("/dashboard");
    } catch (err) {
      setServerError(
        err.message === "User exists" ? "That username is already taken." : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Create an account</h1>

      <form onSubmit={handleSubmit} noValidate>
        {serverError && <p role="alert" style={{ color: "red" }}>{serverError}</p>}

        <label htmlFor="username">Username</label>
        <input id="username" name="username" value={form.username}
               onChange={handleChange} autoComplete="username"
               aria-invalid={!!errors.username} />
        {errors.username && <p style={{ color: "red" }}>{errors.username}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password}
               onChange={handleChange} autoComplete="new-password"
               aria-invalid={!!errors.password} />
        {errors.password && <p style={{ color: "red" }}>{errors.password}</p>}

        <label htmlFor="confirm">Confirm password</label>
        <input id="confirm" name="confirm" type="password" value={form.confirm}
               onChange={handleChange} autoComplete="new-password"
               aria-invalid={!!errors.confirm} />
        {errors.confirm && <p style={{ color: "red" }}>{errors.confirm}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating account…" : "Register"}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/">Log in</Link>
      </p>
    </div>
  );
};

export default Register;