import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getStoredUser, isAdmin, logoutUser } from "../services/AuthService";
import ErrorBoundary from "./ErrorBoundary";

const FRONT_DESK = [["/", "Today"], ["/attendance", "Attendance"], ["/payments", "Payments"]];
const PEOPLE = [["/members", "Members"], ["/trainers", "Trainers"]];

function AppShell() {
  const navigate = useNavigate();
  const people = isAdmin() ? [...PEOPLE, ["/admin/users", "Users"]] : PEOPLE;

  const signOut = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <div className="shell">
      <nav className="side" aria-label="Main">
        <NavLink to="/" className="brand">Gym</NavLink>
        {[["Front desk", FRONT_DESK], ["People", people]].map(([label, links]) => (
          <div key={label} className="side-group">
            <p className="side-label">{label}</p>
            {links.map(([to, text]) => <NavLink key={to} to={to} end className="side-link">{text}</NavLink>)}
          </div>
        ))}
        <div className="side-group side-foot">
          <p className="side-label">{getStoredUser()?.username}</p>
          <button type="button" className="side-link" onClick={signOut}>Sign out</button>
        </div>
      </nav>
      <div className="mobile-bar">
        <NavLink to="/" className="brand">Gym</NavLink>
        <span className="row">
          {isAdmin() ? <NavLink to="/admin/users">Users</NavLink> : null}
          <button type="button" className="btn-text" onClick={signOut}>Sign out</button>
        </span>
      </div>
      <main className="main">
        <ErrorBoundary><Outlet /></ErrorBoundary>
      </main>
      <nav className="tabbar" aria-label="Tabs">
        {[...FRONT_DESK, ...PEOPLE].map(([to, text]) => <NavLink key={to} to={to} end>{text}</NavLink>)}
      </nav>
    </div>
  );
}

export default AppShell;
