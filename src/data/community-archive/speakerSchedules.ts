// Listed program order unless an official start time is present; time zone is India Standard Time.
export const speakerSchedules: Record<number, { sessionIndex?: number; label?: string; time?: string }[]> = {
  3: [
    { sessionIndex: 0, time: "9:40 AM IST" },
    { sessionIndex: 1, time: "10:10 AM IST" },
    { sessionIndex: 2 },
    { sessionIndex: 3 },
  ],
  9: [
    { label: "Welcome and networking game", time: "9:30 AM IST" },
    { sessionIndex: 0, time: "10:00 AM IST" },
    { sessionIndex: 1, time: "10:45 AM IST" },
    { label: "Networking break", time: "11:30 AM IST" },
    { label: "AI quiz", time: "11:45 AM IST" },
    { sessionIndex: 2, time: "12:00 PM IST" },
    { sessionIndex: 3, time: "1:00 PM IST" },
  ],
  13: [
    { label: "Welcome and introductions" },
    { sessionIndex: 0 },
    { sessionIndex: 1 },
    { sessionIndex: 2 },
    { label: "Halfway group photo" },
    { sessionIndex: 3 },
    { label: "Tamil Nadu Java User Group quiz" },
    { sessionIndex: 4 },
    { label: "Digital Dreamers Den quiz" },
    { label: "DevCarnival community help desk" },
  ],
};

export const speakerScheduleSources: Record<number, string> = {
  3: "https://luma.com/xjcceyx6",
  9: "https://luma.com/z9tbxf4a",
  13: "https://luma.com/3qyg13sm",
};
