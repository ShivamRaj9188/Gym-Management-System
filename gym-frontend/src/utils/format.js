export const rupees = amount => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const pad = n => String(n).padStart(2, "0");

/** Today in the viewer's timezone, as YYYY-MM-DD. */
export const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** The current time as HH:mm. */
export const timeNow = () => {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

/** "2026-12-25" to "25 Dec 2026" */
export const formatDate = date =>
  date ? new Date(`${date}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

/** "19:42:10" to "7:42 pm" */
export const formatTime = time => {
  if (!time) return "";
  const [hours, minutes] = time.split(":");
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "am" : "pm"}`;
};

export const formatHour = hour => (hour === 12 ? "Noon" : `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`);

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
