import { useEffect, useState } from "react";
import { getMembers } from "../services/MemberService";
import {
  createPayment, deletePayment, getPayments, getPaymentsByMember, getPaymentsByStatus, updatePaymentStatus,
} from "../services/PaymentService";
import { getActivePlans } from "../services/PlanService";
import { isAdmin } from "../services/AuthService";
import { Field, Loading, Notice, Pager, Sheet } from "../components/ui";
import { formatDate, rupees, today } from "../utils/format";
import { useAction } from "../utils/useAction";

const STATUSES = [["PENDING", "Pending"], ["PAID", "Paid"], ["FAILED", "Failed"]];
const METHODS = [["CASH", "Cash"], ["CARD", "Card"], ["UPI", "UPI"]];
const year = new Date().getFullYear();

async function fetchPayments(member, status, page) {
  if (member) {
    const rows = await getPaymentsByMember(Number(member));
    return { rows: status ? rows.filter(r => r.status === status) : rows, totalPages: 1 };
  }
  if (status) return { rows: await getPaymentsByStatus(status), totalPages: 1 };
  const data = await getPayments(page);
  return { rows: data.content, totalPages: data.totalPages };
}

function PaymentForm({ members, plans, onSave, onClose }) {
  const [form, setForm] = useState({
    memberId: "", planId: "", amount: "", paymentDate: today(), status: "PENDING", paymentMethod: "", dueDate: "",
  });
  const [status, run] = useAction();
  const set = key => e => setForm(prev => ({ ...prev, [key]: e.target.value }));
  const plan = plans.find(p => p.id === Number(form.planId));

  const choosePlan = e => {
    const next = plans.find(p => p.id === Number(e.target.value));
    setForm(prev => ({ ...prev, planId: e.target.value, amount: next ? next.price : prev.amount }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const ok = await run(() => createPayment({
      memberId: Number(form.memberId),
      planId: Number(form.planId),
      amount: Number(form.amount),
      paymentDate: form.paymentDate,
      status: form.status,
      paymentMethod: form.paymentMethod || null,
      dueDate: form.dueDate || null,
    }));
    if (ok) onSave("Payment added.");
  };

  return (
    <Sheet label="Add a payment" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <h2 className="heading">Add a payment</h2>
        <Notice status={status} />
        <div className="form-grid">
          <Field label="Member">
            <select className="input" value={form.memberId} onChange={set("memberId")} required>
              <option value="">Choose a member</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
          <Field label="Plan">
            <select className="input" value={form.planId} onChange={choosePlan} required>
              <option value="">Choose a plan</option>
              {plans.map(p => <option key={p.id} value={p.id}>{p.name}, {rupees(p.price)}</option>)}
            </select>
          </Field>
          <Field label={plan ? `Amount, at least ${rupees(plan.price)}` : "Amount in rupees"}>
            <input type="number" className="input" min={plan?.price ?? 1} step="0.01" value={form.amount} onChange={set("amount")} required />
          </Field>
          <Field label="Status">
            <select className="input" value={form.status} onChange={set("status")}>
              {STATUSES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </Field>
          <Field label="Payment date">
            <input type="date" className="input" min={`${year}-01-01`} max={`${year}-12-31`} value={form.paymentDate} onChange={set("paymentDate")} required />
          </Field>
          <Field label="Due date, optional">
            <input type="date" className="input" min={form.paymentDate || undefined} value={form.dueDate} onChange={set("dueDate")} />
          </Field>
          <Field label="Paid by, optional">
            <select className="input" value={form.paymentMethod} onChange={set("paymentMethod")}>
              <option value="">Not set</option>
              {METHODS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </Field>
        </div>
        <div className="row">
          <button type="submit" className="btn">Add payment</button>
          <button type="button" className="btn-text" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Sheet>
  );
}

function PaymentTracking() {
  const [list, setList] = useState(null);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [filter, setFilter] = useState({ member: "", status: "", page: 0 });
  const [adding, setAdding] = useState(false);
  const [reloads, setReloads] = useState(0);
  const [status, run, setStatus] = useAction();

  useEffect(() => {
    getMembers(0, 100).then(res => setMembers(res.content)).catch(() => {});
    getActivePlans().then(setPlans).catch(() => {});
  }, []);

  useEffect(() => {
    let current = true;
    fetchPayments(filter.member, filter.status, filter.page)
      .then(next => { if (current) setList(next); })
      .catch(() => {
        if (!current) return;
        setList({ rows: [], totalPages: 0 });
        setStatus({ text: "Payments could not be loaded. Reload the page to try again.", error: true });
      });
    return () => { current = false; };
  }, [filter, reloads, setStatus]);

  const act = async (action, done) => {
    await run(action, done);
    setReloads(n => n + 1);
  };

  const handleDelete = payment => {
    if (!window.confirm(`Delete ${payment.memberName}'s payment of ${rupees(payment.amount)}?`)) return;
    act(() => deletePayment(payment.id), "Payment deleted.");
  };

  if (!list) return <Loading />;

  return (
    <>
      <header className="page-head">
        <h1 className="title">Payments</h1>
        <button type="button" className="btn btn-block" onClick={() => setAdding(true)}>Add a payment</button>
      </header>
      <Notice status={status} />
      <div className="row">
        <div className="seg" role="group" aria-label="Status">
          {[["", "All"], ...STATUSES].map(([value, text]) => (
            <button key={value} type="button" aria-pressed={filter.status === value} onClick={() => setFilter({ ...filter, status: value, page: 0 })}>{text}</button>
          ))}
        </div>
        <select className="input" style={{ width: "auto" }} aria-label="Member" value={filter.member} onChange={e => setFilter({ ...filter, member: e.target.value, page: 0 })}>
          <option value="">Everyone</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>
      <section className="panel" aria-label="Payments">
        {list.rows.length === 0 ? <p className="empty">No payments to show.</p> : (
          <ul className="rows wide">
            {list.rows.map(p => (
              <li key={p.id}>
                <span className="item">
                  {p.memberName}, <span className="num">{rupees(p.amount)}</span>
                  <small>{p.planName}, {formatDate(p.paymentDate)}{p.status !== "PAID" && p.dueDate ? `, due ${formatDate(p.dueDate)}` : ""}</small>
                </span>
                <span className="actions">
                  <select className={`input ${p.status === "PAID" ? "" : "warn"}`} aria-label={`Status of ${p.memberName}'s payment`} value={p.status}
                    disabled={Number(p.paymentDate?.slice(0, 4)) < year}
                    onChange={e => act(() => updatePaymentStatus(p.id, e.target.value), "Status saved.")}>
                    {STATUSES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                  {isAdmin() ? <button type="button" className="btn-text" aria-label={`Delete ${p.memberName}'s payment`} onClick={() => handleDelete(p)}>Delete</button> : null}
                </span>
              </li>
            ))}
          </ul>
        )}
        <Pager page={filter.page} totalPages={list.totalPages} onChange={page => setFilter({ ...filter, page })} />
      </section>
      {adding ? (
        <PaymentForm members={members} plans={plans} onClose={() => setAdding(false)}
          onSave={text => { setAdding(false); setStatus({ text }); setReloads(n => n + 1); }} />
      ) : null}
    </>
  );
}

export default PaymentTracking;
