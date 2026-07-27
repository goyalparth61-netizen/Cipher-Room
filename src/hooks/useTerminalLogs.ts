import { useState, useEffect, useRef } from "react";

const LOGS = [
  "Subject detected...",
  "Mission generated...",
  "Observation active...",
  "Trust score updated...",
  "Threat recalculated...",
  "Neural scan complete...",
  "Access level verified...",
  "Biometric match found...",
  "Encryption key rotated...",
  "Firewall breach detected...",
  "New subject entering facility...",
  "Running behavioral analysis...",
];

const INTERVAL_MIN = 2000;
const INTERVAL_MAX = 4000;

export function useTerminalLogs() {
  const [logs, setLogs] = useState<string[]>([LOGS[0]]);
  const indexRef = useRef(0);

  useEffect(() => {
    const addLog = () => {
      indexRef.current = (indexRef.current + 1) % LOGS.length;
      setLogs((prev) => [...prev.slice(-8), LOGS[indexRef.current]]);
      scheduleNext();
    };

    const scheduleNext = () => {
      const delay =
        INTERVAL_MIN + Math.random() * (INTERVAL_MAX - INTERVAL_MIN);
      setTimeout(addLog, delay);
    };

    const initialTimeout = setTimeout(addLog, 3000);
    return () => clearTimeout(initialTimeout);
  }, []);

  return logs;
}
