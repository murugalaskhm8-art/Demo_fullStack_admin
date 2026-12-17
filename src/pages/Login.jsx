import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, saveToken } from "../api.js";
import { Icon, Field, Notice } from "../components/authParts.jsx";
import { validateEmail } from "../utils/validators.js";
import "./Login.css";

/* =========================================================
   Admin login page: Sign In only (admins are not self-registered).
   The email and password are checked by the backend
   (ADMIN_EMAIL and ADMIN_PASSWORD in server/.env).
   ========================================================= */

const empty = { email: "", password: "" };

export default function Login() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  }

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    validateEmail(values.email, errs);
    if (!values.password) errs.password = "Password is required.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setNotice(null);
    try {
      const data = await api("/login", { method: "POST", body: { email: values.email, password: values.password } });
      saveToken(data.token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="brand-panel">
        <div className="brand-inner">
          <div className="brand-logo">
            <span className="brand-logo-mark">
              <Icon name="user" size={22} />
            </span>
            <span className="brand-logo-text">Admin Panel</span>
          </div>
          <h1>Keep the marketplace clean.</h1>
          <p className="brand-description">Review products added by sellers and accept or reject them.</p>
        </div>
        <span className="blob blob-1" aria-hidden="true" />
        <span className="blob blob-2" aria-hidden="true" />
      </aside>

      <main className="form-panel">
        <div className="auth-card">
          <header className="form-header">
            <h2>Admin sign in</h2>
            <p>Sign in to review seller products.</p>
          </header>

          <Notice notice={notice} />

          <form className="auth-form" onSubmit={submit} noValidate>
            <Field
              id="email"
              label="Email address"
              icon="mail"
              type="email"
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="admin@example.com"
              autoComplete="email"
            />
            <Field
              id="password"
              label="Password"
              icon="lock"
              type="password"
              value={values.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <button type="submit" className="primary-button" disabled={loading}>
              Sign In
            </button>
          </form>

        </div>
      </main>
    </div>
  );
}
