import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardData } from "../services/HomeService";
import { getAttendanceByDate } from "../services/AttendanceService";
import { getPaymentsByStatus } from "../services/PaymentService";
import { getErrorMessage } from "../services/api";
import { Loading, Notice } from "../components/ui";
import { formatDate, formatHour, formatTime, plural, rupees, today } from "../utils/format";

/** Counts check-ins per hour, from 6 am to 9 pm or wider if someone came outside those hours. */
function byHour(rows) {
  const hours = rows.filter(r => r.checkIn).map(r => Number(r.checkIn.split(":")[0]));
  const from = Math.min(6, ...hours);
  const to = Math.max(21, ...hours);
  return Array.from({ length: to - from + 1 }, (_, i) => ({
    hour: from + i,
    count: hours.filter(h => h === from + i).length,
  }));
}

function CheckInChart({ rows }) {
  const hours = byHour(rows);
  const peak = Math.max(...hours.map(h => h.count));
  return (
    <section className="panel">
      <h2 className="subhead">Check-ins by hour</h2>
      {peak === 0 ? <p className="empty">The busy hours show up here once people check in.</p> : (
        <ul className="chart">
          {hours.map(({ hour, count }) => (
            <li key={hour} title={`${formatHour(hour)}: ${count}`} aria-label={`${formatHour(hour)}: ${plural(count, "check-in")}`}>
              <span className="col"><i style={{ height: `${(count / peak) * 100}%` }} data-peak={count === peak || undefined} /></span>
              <span className="hour" aria-hidden="true">{hour % 6 === 0 ? formatHour(hour) : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getDashboardData(), getAttendanceByDate(today()), getPaymentsByStatus("PENDING")])
      .then(([totals, attendance, pending]) => setData({ totals, attendance, pending }))
      .catch(err => setError(getErrorMessage(err)));
  }, []);

  if (error) return <><h1 className="title">Today</h1><Notice status={{ text: error, error: true }} /></>;
  if (!data) return <Loading />;

  const { totals, attendance, pending } = data;
  const latest = [...attendance].sort((a, b) => (b.checkIn || "").localeCompare(a.checkIn || "")).slice(0, 5);
  // Oldest due date first; payments without one go last.
  const due = [...pending].sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999")).slice(0, 5);

  return (
    <>
      <header className="page-head">
        <div className="stack">
          <h1 className="title num">
            {attendance.length === 0 ? "Nobody has checked in yet." : `${plural(attendance.length, "person", "people")} trained today.`}
          </h1>
          <p className="lede">{plural(totals.activeMembers, "active member")}, {plural(totals.totalTrainers, "trainer")}.</p>
        </div>
        <Link to="/attendance" className="btn btn-block">Check someone in</Link>
      </header>
      <CheckInChart rows={attendance} />
      <div className="split">
        <section className="panel">
          <div className="panel-head">
            <h2 className="subhead">Payments due</h2>
            <Link to="/payments" className="btn-text small">See all</Link>
          </div>
          {due.length === 0 ? <p className="empty">Nothing is due.</p> : (
            <ul className="rows">
              {due.map(p => (
                <li key={p.id}>
                  <span className="item">
                    {p.memberName}
                    {p.dueDate ? <small className={p.dueDate < today() ? "warn" : ""}>{p.dueDate < today() ? "Was due" : "Due"} {formatDate(p.dueDate)}</small> : null}
                  </span>
                  <span className="v">{rupees(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2 className="subhead">Just checked in</h2>
            <Link to="/attendance" className="btn-text small">See all</Link>
          </div>
          {latest.length === 0 ? <p className="empty">People who check in are listed here.</p> : (
            <ul className="rows">
              {latest.map(a => <li key={a.id}><span className="item">{a.memberName}</span><span className="muted v">{formatTime(a.checkIn)}</span></li>)}
            </ul>
          )}
        </section>
        <section className="panel">
          <h2 className="subhead">Totals</h2>
          <dl className="rows">
            <div><dt>Members</dt><dd>{totals.totalMembers}</dd></div>
            <div><dt>Revenue collected</dt><dd>{rupees(totals.totalRevenue)}</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}

export default Dashboard;
