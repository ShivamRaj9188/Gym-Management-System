import { useState } from "react";
import { getErrorMessage } from "../services/api";

/**
 * Runs an API call and keeps the message to show for it.
 * run() resolves to true when the call worked.
 */
export function useAction() {
  const [status, setStatus] = useState(null);

  const run = async (action, done) => {
    setStatus(null);
    try {
      await action();
      if (done) setStatus({ text: done });
      return true;
    } catch (error) {
      setStatus({ text: getErrorMessage(error), error: true });
      return false;
    }
  };

  return [status, run, setStatus];
}
