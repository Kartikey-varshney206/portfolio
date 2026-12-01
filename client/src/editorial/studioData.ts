import { PROFILE } from "../data/portfolioData";

export const studioProfile = PROFILE;
export const snapshot = { repositories: 15, languageCategories: 14, kotlinRepositories: 4, sourceBytes: 12752556 };

export { domains } from "./skillData";

export const honors = [
  { rank: "1st", event: "Virtuovation 2.0 AR/VR Hackathon" },
  { rank: "1st", event: "Build Bengaluru 2.0 Hackathon" },
  { rank: "1st", event: "GenBLAZE Hackathon" },
  { rank: "1st", event: "A14SocialGood Ideathon" },
  { rank: "2nd", event: "EUREKA Startup Pitching Ideathon" },
  { rank: "2nd", event: "ImpactX National-Level Hackathon" },
  { rank: "2nd", event: "HACK ATTACK" },
  { rank: "3rd", event: "Hacktoberfest Hack Day" },
  { rank: "3rd", event: "Build Bengaluru Hackathon", detail: "Microsoft Luxor Office" },
  { rank: "Top 5", event: "Databricks Campus Hackathon", detail: "BMSCE Edition" },
];

export const timeline = [
  { date: "2024 — 2028", title: "AMC Engineering College", subtitle: "B.E. · Computer Science Engineering · AI / ML", detail: "Undergraduate degree in progress. Expected graduation: 2028." },
  { date: "SEP 2026", title: "iHub, IIT Roorkee / Intellipaat", subtitle: "Professional Certification Program · CSE", detail: "Professional Certification Program in Computer Science Engineering — iHub, IIT Roorkee. Listed on LinkedIn with Intellipaat as the issuing authority." },
  { date: "AUG — SEP 2026", title: "Bengaluru Tech Week", subtitle: "Student Volunteer", detail: "Student volunteer role listed for August–September 2026." },
  { date: "OCT 2024", title: "IBM", subtitle: "Python for Data Science", detail: "Python for Data Science certification, listed on LinkedIn in October 2024." },
  { date: "2022 — 2024", title: "SSMRV PU College", subtitle: "Pre-University · Computer Science", detail: "Pre-university studies in Computer Science, 2022–2024." },
];

export const process = [
  { title: "Find the friction.", text: "Start with a real problem. Understand the people, the context, and the constraints." },
  { title: "Make it tangible.", text: "Sketch the system. Connect the interface, the intelligence, and the hardware." },
  { title: "Build. Test. Rebuild.", text: "Prototype the difficult part first. Keep the feedback loop short and the trade-offs visible." },
  { title: "Put it in the world.", text: "A working demo beats a perfect slide. Document the decisions and keep learning." },
];
