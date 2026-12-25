import { useEffect, useRef } from "react";

/** Modal on the native dialog element, which handles focus and Escape. */
export function Sheet({ label, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="sheet" aria-label={label} style={{ margin: "auto" }} onClose={onClose}>
      {children}
    </dialog>
  );
}

export function Field({ label, error, children }) {
  return (
    <label className="field">
      {label}
      {children}
      {error ? <span className="error" role="alert">{error}</span> : null}
    </label>
  );
}

export function Notice({ status }) {
  if (!status) return null;
  return (
    <p className={`notice ${status.error ? "notice-error" : ""}`} role={status.error ? "alert" : "status"}>
      {status.text}
    </p>
  );
}

export function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="pager">
      <button type="button" className="btn-text" disabled={page === 0} onClick={() => onChange(page - 1)}>Previous</button>
      <span className="muted small num">Page {page + 1} of {totalPages}</span>
      <button type="button" className="btn-text" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}

export function Loading() {
  return <div className="skeleton" style={{ height: 320 }} role="status" aria-label="Loading" />;
}
