import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../services/AuthService";
import { Field, Notice } from "../components/ui";
import { useAction } from "../utils/useAction";

const USERNAME_REGEX = /^[A-Za-z0-9._]+$/;
const MIN_USERNAME_LENGTH = 3;
const MAX_USERNAME_LENGTH = 20;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 64;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;

const validateSignup = (usernameInput, passwordInput) => {
  const normalizedUsername = usernameInput.trim();

  if (!normalizedUsername || !passwordInput.trim()) {
    return "Username and password are required.";
  }

  if (
    normalizedUsername.length < MIN_USERNAME_LENGTH ||
    normalizedUsername.length > MAX_USERNAME_LENGTH
  ) {
    return `Username must be ${MIN_USERNAME_LENGTH}-${MAX_USERNAME_LENGTH} characters.`;
  }

  if (!USERNAME_REGEX.test(normalizedUsername)) {
    return "Username can only contain letters, numbers, dot, and underscore.";
  }

  if (
    passwordInput.length < MIN_PASSWORD_LENGTH ||
    passwordInput.length > MAX_PASSWORD_LENGTH
  ) {
    return `Password must be ${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters.`;
  }

  if (/\s/.test(passwordInput)) {
    return "Password must not contain spaces.";
  }

  if (!PASSWORD_REGEX.test(passwordInput)) {
    return "Password must include uppercase, lowercase, number, and special character.";
  }

  return "";
};

function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, run, setStatus] = useAction();
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    const problem = validateSignup(username, password);
    if (problem) {
      setStatus({ text: problem, error: true });
      return;
    }
    setLoading(true);
    const ok = await run(() => signupUser({ username: username.trim(), password }));
    setLoading(false);
    if (ok) navigate("/login", { state: { created: true } });
  };

  return (
    <>
      <nav className="topnav" aria-label="Main">
        <Link to="/login" className="brand">Gym</Link>
        <Link to="/login">Sign in</Link>
      </nav>
      <main className="auth">
        <div className="stack">
          <h1 className="title">Join the front desk.</h1>
          <p className="lede">An admin approves new accounts before their first sign in.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <h2 className="heading">Create your account</h2>
          <Notice status={status} />
          <Field label="Username"><input className="input" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></Field>
          <Field label="Password"><input type="password" className="input" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required /></Field>
          <p className="muted small">At least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol.</p>
          <div className="row">
            <button type="submit" className="btn btn-block" disabled={loading}>{loading ? "Creating account" : "Create account"}</button>
            <Link to="/login" className="btn-text">I have an account</Link>
          </div>
        </form>
      </main>
    </>
  );
}

export default Signup;
