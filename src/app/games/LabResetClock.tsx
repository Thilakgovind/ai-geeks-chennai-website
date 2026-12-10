"use client";

import { useEffect, useState } from "react";
import { timeUntilChennaiReset } from "./daily-circuit-rules";
import styles from "./DailyLabLobby.module.css";

export function LabResetClock() {
  const [time, setTime] = useState<string>();
  useEffect(() => {
    function tick() {
      if (!document.hidden) setTime(timeUntilChennaiReset());
    }
    tick();
    const interval = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  return <div className={styles.reset}>
    <span>NEXT DAILY RESET</span>
    <strong role="timer" aria-live="off" data-lab-reset>{time ?? "--:--:--"}</strong>
    <span>Midnight, Chennai time (IST)</span>
  </div>;
}
