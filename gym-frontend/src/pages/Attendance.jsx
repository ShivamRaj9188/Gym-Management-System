import { useEffect, useState } from "react";
import {
  checkOutAttendance, createAttendance, deleteAttendance, getAttendance, getAttendanceByDate, getAttendanceByMember,
} from "../services/AttendanceService";
import { getMembers } from "../services/MemberService";
import { isAdmin } from "../services/AuthService";
import { Field, Loading, Notice, Pager } from "../components/ui";
import { formatDate, formatTime, timeNow, today } from "../utils/format";
import { useAction } from "../utils/useAction";

async function fetchRows(member, date, page) {
  if (member) {
    const rows = await getAttendanceByMember(Number(member));
    return { rows: date ? rows.filter(r => r.date === date) : rows, totalPages: 1 };
  }
  if (date) return { rows: await getAttendanceByDate(date), totalPages: 1 };
  const data = await getAttendance(page);
  return { rows: data.content, totalPages: data.totalPages };
}

function Attendance() {
  const [list, setList] = useState(null);
  const [members, setMembers] = useState([]);
  const [memberId, setMemberId] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [filter, setFilter] = useState({ member: "", date: "", page: 0 });
  const [reloads, setReloads] = useState(0);
  const [status, run, setStatus] = useAction();

  useEffect(() => {
    getMembers(0, 100).then(res => setMembers(res.content)).catch(() => {});
  }, []);

  useEffect(() => {
    let current = true;
    fetchRows(filter.member, filter.date, filter.page)
      .then(next => { if (current) setList(next); })
      .catch(() => {
        if (!current) return;
        setList({ rows: [], totalPages: 0 });
        setStatus({ text: "Attendance could not be loaded. Reload the page to try again.", error: true });
      });
    return () => { current = false; };
  }, [filter, reloads, setStatus]);

  const act = async (action, done) => {
    const ok = await run(action, done);
    if (ok) setReloads(n => n + 1);
    return ok;
  };

  const handleCheckIn = async e => {
    e.preventDefault();
    const name = members.find(m => m.id === Number(memberId))?.name;
    // Send the desk's own time, since the server may be in another timezone.
    const ok = await act(
      () => createAttendance({ memberId: Number(memberId), date: null, checkIn: checkIn || timeNow() }),
      `${name} is checked in.`
    );
    if (ok) { setMemberId(""); setCheckIn(""); }
  };

  const handleDelete = row => {
    if (!window.confirm(`Delete ${row.memberName}'s visit on ${formatDate(row.date)}?`)) return;
    act(() => deleteAttendance(row.id), "Visit deleted.");
  };

  if (!list) return <Loading />;

  return (
    <>
      <h1 className="title">Attendance</h1>
      <Notice status={status} />
      <form className="panel form" onSubmit={handleCheckIn}>
        <h2 className="subhead">Check someone in</h2>
        <div className="form-grid">
          <Field label="Member">
            <select className="input" value={memberId} onChange={e => setMemberId(e.target.value)} required>
              <option value="">Choose a member</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
          <Field label="Time, if not now">
            <input type="time" className="input" value={checkIn} onChange={e => setCheckIn(e.target.value)} />
          </Field>
          <button type="submit" className="btn">Check in</button>
        </div>
      </form>

      <section className="panel">
        <h2 className="subhead">Visits</h2>
        <div className="form-grid" style={{ padding: "8px 0 12px" }}>
          <Field label="Member">
            <select className="input" value={filter.member} onChange={e => setFilter({ ...filter, member: e.target.value, page: 0 })}>
              <option value="">Everyone</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
          <Field label="Date">
            <input type="date" className="input" value={filter.date} onChange={e => setFilter({ ...filter, date: e.target.value, page: 0 })} />
          </Field>
        </div>
        {list.rows.length === 0 ? <p className="empty">No visits to show.</p> : (
          <ul className="rows wide">
            {list.rows.map(row => (
              <li key={row.id}>
                <span className="item">
                  {row.memberName}
                  <small>{formatDate(row.date)}, {formatTime(row.checkIn)}{row.checkOut ? ` to ${formatTime(row.checkOut)}` : ""}</small>
                </span>
                <span className="actions">
                  {!row.checkOut && row.date === today() ? (
                    <button type="button" className="btn-text" aria-label={`Check out ${row.memberName}`} onClick={() => act(() => checkOutAttendance(row.id), `${row.memberName} is checked out.`)}>Check out</button>
                  ) : null}
                  {isAdmin() ? <button type="button" className="btn-text" aria-label={`Delete visit by ${row.memberName}`} onClick={() => handleDelete(row)}>Delete</button> : null}
                </span>
              </li>
            ))}
          </ul>
        )}
        <Pager page={filter.page} totalPages={list.totalPages} onChange={page => setFilter({ ...filter, page })} />
      </section>
    </>
  );
}

export default Attendance;
