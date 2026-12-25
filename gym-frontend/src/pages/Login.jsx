import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { isAuthenticated, loginUser } from "../services/AuthService";
import { Field, Notice } from "../components/ui";
import { useAction } from "../utils/useAction";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, run] = useAction();
  const created = useLocation().state?.created;

  if (isAuthenticated()) return <Navigate to="/" replace />;

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    await run(() => loginUser({ username: username.trim(), password }));
    setLoading(false);
  };

  // Public demo account, reset by the backend on every start.
  const fillDemo = () => {
    setUsername("admin");
    setPassword("admin123");
  };

  return (
    <>
      <nav className="topnav" aria-label="Main">
        <Link to="/login" className="brand">Gym</Link>
        <Link to="/signup">Create account</Link>
      </nav>
      <main className="auth">
        <div className="stack">
          <h1 className="title">Run the front desk from one screen.</h1>
          <p className="lede">Members, trainers, attendance and payments.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <h2 className="heading">Sign in</h2>
          <Notice status={status || (created && { text: "Your account is created. An admin has to approve it before you can sign in." })} />
          <Field label="Username"><input className="input" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></Field>
          <Field label="Password"><input type="password" className="input" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></Field>
          <div className="row">
            <button type="submit" className="btn btn-block" disabled={loading}>{loading ? "Signing in" : "Sign in"}</button>
            <button type="button" className="btn-text" onClick={fillDemo}>Use the demo account</button>
          </div>
        </form>
      </main>
    </>
  );
}

export default Login;
