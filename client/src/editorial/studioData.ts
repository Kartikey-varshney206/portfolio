import { PROFILE } from "../data/portfolioData";

export const studioProfile = PROFILE;
// Legacy source-language metrics describe the curated sample, not all public repositories.
export const snapshot = { repositories: 27, languageCategories: 14, kotlinRepositories: 4, sourceBytes: 12752556, checkedAt: "25 December 2026" };
export { domains } from "./skillData";

export type Honor = { id: string; rank: string; event: string; detail?: string; latest?: boolean; date?: string };
export const honors: Honor[] = [
  { id: "atme-mysuru", rank: "Winner", event: "Hackathon win · ATME, Mysuru", detail: "ATME College of Engineering · Mysuru", latest: true },
  { id: "virtuovation-2", rank: "1st", event: "Virtuovation 2.0 AR/VR Hackathon" },
  { id: "build-bengaluru-2", rank: "1st", event: "Build Bengaluru 2.0 Hackathon" },
  { id: "genblaze", rank: "1st", event: "GenBLAZE Hackathon" },
  { id: "a14socialgood", rank: "1st", event: "A14SocialGood Ideathon" },
  { id: "eureka", rank: "2nd", event: "EUREKA Startup Pitching Ideathon" },
  { id: "impactx", rank: "2nd", event: "ImpactX National-Level Hackathon" },
  { id: "hack-attack", rank: "2nd", event: "HACK ATTACK" },
  { id: "hacktoberfest", rank: "3rd", event: "Hacktoberfest Hack Day" },
  { id: "build-bengaluru", rank: "3rd", event: "Build Bengaluru Hackathon", detail: "Microsoft Luxor Office" },
  { id: "databricks-bmsce", rank: "Top 5", event: "Databricks Campus Hackathon", detail: "BMSCE Edition" },
];

export const honorCounts = honors.reduce<Record<string, number>>((counts, honor) => {
  counts[honor.rank] = (counts[honor.rank] || 0) + 1;
  return counts;
}, {});

export const timeline = [
  { date: "2024 — 2028", title: "ATME College of Engineering", subtitle: "B.E. · Computer Science & Engineering · AI / ML", detail: "Undergraduate degree in Computer Science & Engineering with a focus on Artificial Intelligence and Machine Learning. Expected graduation: 2028." },
  { date: "2022 — 2024", title: "SSMRV PU College", subtitle: "Pre-University · Computer Science", detail: "Pre-university studies in Computer Science." },
  { date: "SCHOOL EDUCATION", title: "Royal School", subtitle: "Schooling & foundations", detail: "School education before pre-university studies." },
];

export const certifications = [
  { date: "SEP 2026", title: "iHub, IIT Roorkee / Intellipaat", subtitle: "Professional Certification Program · CSE", detail: "Professional certification course in Computer Science Engineering, separate from the undergraduate degree." },
  { date: "OCT 2024", title: "IBM", subtitle: "Python for Data Science", detail: "Certification course in Python for Data Science." },
];

export const volunteering = [
  { date: "AUG — SEP 2026", title: "Bengaluru Tech Week", subtitle: "Student Volunteer", detail: "Volunteered at Bengaluru Tech Week, meeting founders, creators, and professionals from across the technology community." },
];

export const process = [
  { title: "Find the friction.", text: "Start with a real problem. Understand the people, the context, and the constraints." },
  { title: "Make it tangible.", text: "Connect the interface, the intelligence, and the data." },
  { title: "Build. Test. Rebuild.", text: "Prototype the difficult part first. Keep the feedback loop short." },
  { title: "Put it in the world.", text: "Make a working demo, document the decisions, and keep learning." },
];
