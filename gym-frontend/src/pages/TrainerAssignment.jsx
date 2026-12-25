import { useEffect, useState } from "react";
import { assignTrainerToMember, getMembers, removeTrainerFromMember } from "../services/MemberService";
import { createTrainer, deleteTrainer, getTrainers, updateTrainer } from "../services/TrainerService";
import { Field, Loading, Notice, Sheet } from "../components/ui";
import { plural } from "../utils/format";
import { useAction } from "../utils/useAction";
import { checkTrainer, hasErrors } from "../utils/validators";

function TrainerForm({ trainer, onSave, onClose }) {
  const [form, setForm] = useState({
    name: trainer.name || "", specialization: trainer.specialization || "", email: trainer.email || "", phone: trainer.phone || "",
  });
  const [errors, setErrors] = useState({});
  const [status, run] = useAction();
  const set = key => e => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
    };
    const found = checkTrainer(payload);
    setErrors(found);
    if (hasErrors(found)) return;
    const ok = await run(() => (trainer.id ? updateTrainer(trainer.id, payload) : createTrainer(payload)));
    if (ok) onSave(trainer.id ? "Trainer saved." : `${payload.name} is added.`);
  };

  return (
    <Sheet label={trainer.id ? "Edit trainer" : "Add a trainer"} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h2 className="heading">{trainer.id ? "Edit trainer" : "Add a trainer"}</h2>
        <Notice status={status} />
        <Field label="Name" error={errors.name}><input className="input" maxLength={60} value={form.name} onChange={set("name")} /></Field>
        <Field label="Specialization" error={errors.specialization}><input className="input" maxLength={80} value={form.specialization} onChange={set("specialization")} /></Field>
        <div className="form-grid" style={{ alignItems: "start" }}>
          <Field label="Email" error={errors.email}><input type="email" className="input" maxLength={254} value={form.email} onChange={set("email")} /></Field>
          <Field label="Phone" error={errors.phone}><input type="tel" className="input" maxLength={10} value={form.phone} onChange={set("phone")} /></Field>
        </div>
        <div className="row">
          <button type="submit" className="btn">{trainer.id ? "Save" : "Add trainer"}</button>
          <button type="button" className="btn-text" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Sheet>
  );
}

function TrainerAssignment() {
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);
  const [pair, setPair] = useState({ memberId: "", trainerId: "" });
  const [reloads, setReloads] = useState(0);
  const [status, run, setStatus] = useAction();

  useEffect(() => {
    let current = true;
    Promise.all([getTrainers(0, 100), getMembers(0, 100)])
      .then(([trainers, members]) => { if (current) setData({ trainers: trainers.content, members: members.content }); })
      .catch(() => {
        if (current) setStatus({ text: "Trainers could not be loaded. Reload the page to try again.", error: true });
      });
    return () => { current = false; };
  }, [reloads, setStatus]);

  const act = async (action, done) => {
    if (await run(action, done)) setReloads(n => n + 1);
  };

  const handleDelete = trainer => {
    if (!window.confirm(`Delete ${trainer.name}?`)) return;
    act(() => deleteTrainer(trainer.id), "Trainer deleted.");
  };

  const handlePair = e => {
    e.preventDefault();
    const removing = e.nativeEvent.submitter?.value === "remove";
    const call = removing ? removeTrainerFromMember : assignTrainerToMember;
    act(() => call(Number(pair.memberId), Number(pair.trainerId)), removing ? "Trainer removed from this member." : "Trainer assigned.");
  };

  if (!data) return status ? <Notice status={status} /> : <Loading />;
  const { trainers, members } = data;

  return (
    <>
      <header className="page-head">
        <h1 className="title">Trainers</h1>
        <button type="button" className="btn btn-block" onClick={() => setEditing({})}>Add a trainer</button>
      </header>
      <Notice status={status} />
      <section className="panel" aria-label="Trainers">
        {trainers.length === 0 ? <p className="empty">Trainers you add are listed here.</p> : (
          <ul className="rows wide">
            {trainers.map(t => (
              <li key={t.id}>
                <span className="item">{t.name}<small>{t.specialization ? `${t.specialization}, ` : ""}{plural(t.memberCount ?? 0, "member")}</small></span>
                <span className="actions">
                  <button type="button" className="btn-text" aria-label={`Edit ${t.name}`} onClick={() => setEditing(t)}>Edit</button>
                  <button type="button" className="btn-text" aria-label={`Delete ${t.name}`} onClick={() => handleDelete(t)}>Delete</button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <form className="panel form" onSubmit={handlePair}>
        <h2 className="subhead">Match a member with a trainer</h2>
        <div className="form-grid">
          <Field label="Member">
            <select className="input" value={pair.memberId} onChange={e => setPair({ ...pair, memberId: e.target.value })} required>
              <option value="">Choose a member</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
          <Field label="Trainer">
            <select className="input" value={pair.trainerId} onChange={e => setPair({ ...pair, trainerId: e.target.value })} required>
              <option value="">Choose a trainer</option>
              {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="row">
          <button type="submit" className="btn">Assign</button>
          <button type="submit" value="remove" className="btn-text">Remove this match</button>
        </div>
      </form>
      {editing ? (
        <TrainerForm trainer={editing} onClose={() => setEditing(null)}
          onSave={text => { setEditing(null); setStatus({ text }); setReloads(n => n + 1); }} />
      ) : null}
    </>
  );
}

export default TrainerAssignment;
