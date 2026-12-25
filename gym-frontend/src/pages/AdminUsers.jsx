import { useEffect, useState } from "react";
import { deleteUser, getUsers, unverifyUser, verifyUser } from "../services/AdminService";
import { Loading, Notice, Pager } from "../components/ui";
import { useAction } from "../utils/useAction";

function AdminUsers() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(0);
  const [reloads, setReloads] = useState(0);
  const [status, run, setStatus] = useAction();

  useEffect(() => {
    let current = true;
    getUsers(page)
      .then(res => { if (current) setData(res); })
      .catch(() => {
        if (current) setStatus({ text: "Users could not be loaded. Reload the page to try again.", error: true });
      });
    return () => { current = false; };
  }, [page, reloads, setStatus]);

  const act = async (action, done) => {
    if (await run(action, done)) setReloads(n => n + 1);
  };

  const handleDelete = user => {
    if (!window.confirm(`Delete the account ${user.username}?`)) return;
    act(() => deleteUser(user.id), "Account deleted.");
  };

  if (!data) return status ? <Notice status={status} /> : <Loading />;

  return (
    <>
      <div className="stack">
        <h1 className="title">Users</h1>
        <p className="lede">New accounts can sign in once you approve them.</p>
      </div>
      <Notice status={status} />
      <section className="panel" aria-label="Users">
        <ul className="rows wide">
          {data.content.map(user => {
            const admin = user.role?.toUpperCase() === "ADMIN";
            return (
              <li key={user.id}>
                <span className="item">
                  {user.username}
                  <small className={user.verified ? "" : "warn"}>{admin ? "Admin" : user.verified ? "Approved" : "Waiting for approval"}</small>
                </span>
                {admin ? null : (
                  <span className="actions">
                    {user.verified
                      ? <button type="button" className="btn-text" aria-label={`Block ${user.username}`} onClick={() => act(() => unverifyUser(user.id), `${user.username} can no longer sign in.`)}>Block</button>
                      : <button type="button" className="btn-text" aria-label={`Approve ${user.username}`} onClick={() => act(() => verifyUser(user.id), `${user.username} can sign in now.`)}>Approve</button>}
                    <button type="button" className="btn-text" aria-label={`Delete ${user.username}`} onClick={() => handleDelete(user)}>Delete</button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
      </section>
    </>
  );
}

export default AdminUsers;
