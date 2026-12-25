export type TimelinePoint = { date: string; text: string };

/** The timeline on /contact/, oldest first. On laptops, points alternate above and below the line. */
export const timeline: { title: string; period: string; points: TimelinePoint[] } = {
  title: "My Journey",
  period: "2023-2028",
  points: [
    { date: "September 2023", text: "Started my BSc at McGill in Computer Science and Statistics." },
    { date: "May 2024", text: "Voted in as VP Finance for Inertia, McGill's Modern Dance Collective." },
    {
      date: "May 2025",
      text: "Transitioned from VP Finance to Co-President of Inertia, holding onto this position for one year.",
    },
    {
      date: "January 2026",
      text: "Worked as an Undergraduate Course Assistant for Math 223, where I graded and gave students feedback on Linear Algebra assignments.",
    },
    {
      date: "September 2026",
      text: "Data Science Co-op at Aviva Canada, where I worked with GAM and XGBoost loss cost models.",
    },
    {
      date: "May 2027",
      text: "Actively searching for research opportunities in the field of AI Ethics and Safety and Data Science Internships.",
    },
    { date: "April 2028", text: "Graduating from McGill University!" },
  ],
};
