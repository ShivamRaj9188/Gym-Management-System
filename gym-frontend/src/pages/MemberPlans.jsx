import { useEffect, useState } from "react";
import {
  createMember, deleteMember, exportMembersToExcel, exportMembersToPdf, getMembers, updateMember,
} from "../services/MemberService";
import { createPlan, deletePlan, getActivePlans, getPlans, updatePlan } from "../services/PlanService";
import { isAdmin } from "../services/AuthService";
import { Field, Loading, Notice, Pager, Sheet } from "../components/ui";
import { plural, rupees } from "../utils/format";
import { useAction } from "../utils/useAction";
import { checkMember, checkPlan, hasErrors } from "../utils/validators";

function MemberForm({ member, plans, onSave, onClose }) {
  const [form, setForm] = useState({
    name: member.name || "", email: member.email || "", phone: member.phone || "",
    planId: member.planId ?? "", active: member.active ?? true,
  });
  const [errors, setErrors] = useState({});
  const [status, run] = useAction();
  const set = key => e => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      planId: form.planId ? Number(form.planId) : null,
      active: form.active,
    };
    const found = checkMember(payload);
    setErrors(found);
    if (hasErrors(found)) return;
    const ok = await run(() => (member.id ? updateMember(member.id, payload) : createMember(payload)));
    if (ok) onSave(member.id ? "Member saved." : `${payload.name} is added.`);
  };

  return (
    <Sheet label={member.id ? "Edit member" : "Add a member"} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h2 className="heading">{member.id ? "Edit member" : "Add a member"}</h2>
        <Notice status={status} />
        <Field label="Name" error={errors.name}><input className="input" maxLength={60} value={form.name} onChange={set("name")} /></Field>
        <div className="form-grid" style={{ alignItems: "start" }}>
          <Field label="Email" error={errors.email}><input type="email" className="input" maxLength={254} value={form.email} onChange={set("email")} /></Field>
          <Field label="Phone" error={errors.phone}><input type="tel" className="input" maxLength={10} value={form.phone} onChange={set("phone")} /></Field>
        </div>
        <Field label="Plan">
          <select className="input" value={form.planId} onChange={set("planId")}>
            <option value="">No plan</option>
            {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <label className="check"><input type="checkbox" checked={form.active} onChange={e => setForm(prev => ({ ...prev, active: e.target.checked }))} />Active member</label>
        <div className="row">
          <button type="submit" className="btn">{member.id ? "Save" : "Add member"}</button>
          <button type="button" className="btn-text" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Sheet>
  );
}

function PlanForm({ plan, onSave, onClose }) {
  const [form, setForm] = useState({
    name: plan.name || "", description: plan.description || "", durationMonths: plan.durationMonths ?? 1,
    price: plan.price ?? 1000, active: plan.active ?? true,
  });
  const [errors, setErrors] = useState({});
  const [status, run] = useAction();
  const set = key => e => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      durationMonths: Number(form.durationMonths),
      price: Number(form.price),
      active: form.active,
    };
    const found = checkPlan(payload);
    setErrors(found);
    if (hasErrors(found)) return;
    const ok = await run(() => (plan.id ? updatePlan(plan.id, payload) : createPlan(payload)));
    if (ok) onSave(plan.id ? "Plan saved." : `${payload.name} plan is added.`);
  };

  return (
    <Sheet label={plan.id ? "Edit plan" : "Add a plan"} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h2 className="heading">{plan.id ? "Edit plan" : "Add a plan"}</h2>
        <Notice status={status} />
        <Field label="Name" error={errors.name}><input className="input" maxLength={60} value={form.name} onChange={set("name")} /></Field>
        <Field label="Description, optional"><textarea className="input" rows={2} value={form.description} onChange={set("description")} /></Field>
        <div className="form-grid" style={{ alignItems: "start" }}>
          <Field label="Length in months" error={errors.durationMonths}><input type="number" className="input" min={1} max={60} value={form.durationMonths} onChange={set("durationMonths")} /></Field>
          <Field label="Price in rupees" error={errors.price}><input type="number" className="input" min={1000} step="0.01" value={form.price} onChange={set("price")} /></Field>
        </div>
        <label className="check"><input type="checkbox" checked={form.active} onChange={e => setForm(prev => ({ ...prev, active: e.target.checked }))} />Offered to new members</label>
        <div className="row">
          <button type="submit" className="btn">{plan.id ? "Save" : "Add plan"}</button>
          <button type="button" className="btn-text" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Sheet>
  );
}

function MemberPlans() {
  const [data, setData] = useState(null);
  const [memberPage, setMemberPage] = useState(0);
  const [planPage, setPlanPage] = useState(0);
  const [editing, setEditing] = useState(null); // { member } or { plan }
  const [reloads, setReloads] = useState(0);
  const [status, run, setStatus] = useAction();

  useEffect(() => {
    let current = true;
    Promise.all([getMembers(memberPage), getPlans(planPage), getActivePlans()])
      .then(([members, plans, activePlans]) => { if (current) setData({ members, plans, activePlans }); })
      .catch(() => {
        if (current) setStatus({ text: "Members could not be loaded. Reload the page to try again.", error: true });
      });
    return () => { current = false; };
  }, [memberPage, planPage, reloads, setStatus]);

  const remove = async (question, action, done) => {
    if (!window.confirm(question)) return;
    if (await run(action, done)) setReloads(n => n + 1);
  };
  const close = () => setEditing(null);
  const saved = text => { close(); setStatus({ text }); setReloads(n => n + 1); };

  if (!data) return status ? <Notice status={status} /> : <Loading />;
  const { members, plans, activePlans } = data;

  return (
    <>
      <header className="page-head">
        <div className="stack">
          <h1 className="title">Members</h1>
          <p className="lede">{plural(members.totalElements, "member")} on {plural(plans.totalElements, "plan")}.</p>
        </div>
        <button type="button" className="btn btn-block" onClick={() => setEditing({ member: {} })}>Add a member</button>
      </header>
      <Notice status={status} />
      <section className="panel" aria-label="Members">
        {members.content.length === 0 ? <p className="empty">Members you add are listed here.</p> : (
          <ul className="rows wide">
            {members.content.map(m => (
              <li key={m.id}>
                <span className="item">{m.name}<small>{m.planName || "No plan"}, {m.phone}{m.active ? "" : ", inactive"}</small></span>
                <span className="actions">
                  <button type="button" className="btn-text" aria-label={`Edit ${m.name}`} onClick={() => setEditing({ member: m })}>Edit</button>
                  <button type="button" className="btn-text" aria-label={`Delete ${m.name}`} onClick={() => remove(`Delete ${m.name}? Their visits and payments are deleted too.`, () => deleteMember(m.id), "Member deleted.")}>Delete</button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <Pager page={memberPage} totalPages={members.totalPages} onChange={setMemberPage} />
      </section>
      {isAdmin() ? (
        <div className="row">
          <span className="muted">Export all members</span>
          <button type="button" className="btn-text" onClick={() => run(exportMembersToExcel)}>Excel</button>
          <button type="button" className="btn-text" onClick={() => run(exportMembersToPdf)}>PDF</button>
        </div>
      ) : null}
      <section className="panel">
        <div className="panel-head">
          <h2 className="subhead">Plans</h2>
          <button type="button" className="btn-text" onClick={() => setEditing({ plan: {} })}>Add a plan</button>
        </div>
        {plans.content.length === 0 ? <p className="empty">Plans you add are listed here.</p> : (
          <ul className="rows wide">
            {plans.content.map(p => (
              <li key={p.id}>
                <span className="item">
                  {p.name}, <span className="num">{rupees(p.price)}</span>
                  <small>{plural(p.durationMonths, "month")}{p.description ? `, ${p.description}` : ""}{p.active ? "" : ", not offered"}</small>
                </span>
                <span className="actions">
                  <button type="button" className="btn-text" aria-label={`Edit ${p.name} plan`} onClick={() => setEditing({ plan: p })}>Edit</button>
                  <button type="button" className="btn-text" aria-label={`Delete ${p.name} plan`} onClick={() => remove(`Delete the ${p.name} plan?`, () => deletePlan(p.id), "Plan deleted.")}>Delete</button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <Pager page={planPage} totalPages={plans.totalPages} onChange={setPlanPage} />
      </section>
      {editing?.member ? <MemberForm member={editing.member} plans={activePlans} onClose={close} onSave={saved} /> : null}
      {editing?.plan ? <PlanForm plan={editing.plan} onClose={close} onSave={saved} /> : null}
    </>
  );
}

export default MemberPlans;
