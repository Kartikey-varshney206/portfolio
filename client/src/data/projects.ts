import { reviews } from "./readmeReviews";

type Domain = "Accessibility" | "Spatial web" | "Business AI" | "Intelligence" | "Agent systems" | "On-device vision" | "Campus";
export type Project = {
  name: string;
  repo: string;
  domain: Domain;
  note: string;
  concept: string;
  stack: string[];
  pipeline: string[];
  languages: Record<string, number>;
  image?: string;
  world?: string;
  credit?: string;
  medium?: string;
};

// GitHub language bytes from the December 2026 repository snapshot; not inferred from the stack.
// README descriptions are deliberately presented as project concepts, not deployment claims.
const catalog: Project[] = [
  {
    name: "VSense", repo: "Vsence", domain: "Accessibility", note: "See differently. Move independently.",
    concept: "An assistive Android app that translates the phone camera into an acoustic picture of the surroundings. Its documented features combine on-device object detection and spatial audio with voice-led scene description, OCR, facial recognition, spatial memory, and fall-triggered Telegram SOS alerts.",
    stack: ["Kotlin", "Android", "YOLOv8", "Spatial audio", "NVIDIA NIM · Llama Vision"],
    pipeline: ["Camera + voice prompt", "On-device detection / cloud scene reasoning", "Spatial cues + spoken guidance"],
    languages: { Kotlin: 95549 }, image: "/images/vsense.webp", world: "cyan", medium: "Native Android",
    credit: "Clover Dynamics · Kartikey Varshney and Kamakhya Anupam Sharma, as credited in the project README.",
  },
  {
    name: "plattAR", repo: "plattAR---AR-Menu-Service", domain: "Spatial web", note: "A menu, in another dimension.",
    concept: "A browser-based augmented-reality restaurant menu. Diners explore 3D food models and preview dishes on their table through their phone camera, without installing a dedicated app.",
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Google Model Viewer"],
    pipeline: ["Browse the menu", "Load a dish's 3D model", "Preview on the table in AR"],
    languages: { TypeScript: 1463817, HTML: 416738, JavaScript: 84840, CSS: 33453, Shell: 18112 },
    image: "/images/plattar.webp", world: "sage",
  },
  {
    name: "Smart Blind Stick", repo: "blind_stick", domain: "Accessibility", note: "Awareness, beyond the screen.",
    concept: "A local camera-vision system for an assistive smart-stick concept. It identifies obstacles, known faces, text, and traffic lights, and announces nearby hazards through audio feedback. The README targets Raspberry Pi 4; hardware deployment is not independently confirmed.",
    stack: ["Python", "YOLOv8", "OpenCV", "DeepFace · Facenet512", "OCR"],
    pipeline: ["Camera frames", "Objects + faces + text / spatial grid", "Prioritized spoken alerts"],
    languages: { Python: 36099 }, image: "/images/stick.webp", world: "red",
  },
  {
    name: "Vyapaar AI", repo: "Manus-AI", domain: "Business AI", note: "A business partner for Indian SMEs.",
    concept: "A hackathon-built native Android business assistant backed by five specialist agents and a coordinating Boss Agent. It uses sales, stock, supplier, and receivables data for advisory, competitor-price research, estimated what-if simulations, and integrated voice workflows.",
    stack: ["Kotlin · Jetpack Compose", "Python · FastAPI", "Databricks", "Anakin", "Bolna · ElevenLabs"],
    pipeline: ["Business data + owner query", "Boss Agent routes to specialists", "Advice, estimated scenarios + voice workflows"],
    languages: { Kotlin: 130783, Python: 52854, Batchfile: 288 },
  },
  {
    name: "CrimeGraph AI", repo: "Anveshak-SIH", domain: "Intelligence", note: "Connect the evidence. Trace the reasoning.",
    concept: "An investigation-support concept that connects fragmented crime records through a provenance-aware knowledge graph. The repository describes synthetic input datasets, entity extraction, graph analytics, explainable leads, and a what-if investigation simulator—not verified operational police use.",
    stack: ["Python", "TypeScript", "Databricks Lakehouse", "NetworkX", "Neo4j adapter"],
    pipeline: ["Synthetic crime records", "Bronze → Silver → Gold + entity extraction", "Knowledge graph + explainable investigation leads"],
    languages: { Python: 238918, TypeScript: 182439, CSS: 3859, JavaScript: 2523, HTML: 360 },
  },
  {
    name: "Agentic Evolution", repo: "agentic-evolution", domain: "Agent systems", note: "Reasoning systems that change their own structure.",
    concept: "An experimental multi-agent framework in which agents collaborate, debate, and evolve their reasoning strategies. The documented design includes mutation, selection, democratic workflow changes, and execution-graph evolution with A/B testing and rollback.",
    stack: ["Python 3.12", "Streamlit", "NVIDIA NIM · Nemotron", "Multi-agent orchestration"],
    pipeline: ["Generated tasks", "Agent society debates + evaluates", "Selection, mutation + workflow revision"],
    languages: { Python: 135131 },
  },
  {
    name: "Workforce Intelligence", repo: "Hack-Attack-CD", domain: "Intelligence", note: "Skills, capacity, and a clearer plan.",
    concept: "A talent-planning application that extracts scope and requirements from documents, matches teams by skills and available capacity, and supports project tracking and workload rebalancing. NVIDIA NIM models power document vision and multi-agent advisory.",
    stack: ["React", "Vite", "JavaScript", "Python", "NVIDIA NIM · Vision + reasoning"],
    pipeline: ["Project documents + talent profiles", "OCR extraction + fit / capacity matching", "Team plan, workload board + advisory"],
    languages: { JavaScript: 774896, CSS: 50244, Python: 14597, HTML: 1374 },
  },
  {
    name: "SME Growth Advisor", repo: "AI-Powered-SME-Growth-Advisor", image: "/images/sme-advisor.webp", world: "sme", medium: "Analytics dashboard", domain: "Business AI", note: "Business data, made actionable.",
    concept: "An AI-assisted operating dashboard for small and medium enterprises. It combines cashflow visibility, pricing intelligence, supplier advisory, and a conversational interface backed by FastAPI. The documented advisory logic uses business KPIs and Gemma-style responses.",
    stack: ["JavaScript · HTML · CSS", "Python · FastAPI", "KPI-based advisory", "SQLite"],
    pipeline: ["Business records", "Dashboard aggregation + KPI-based advisory", "Cashflow, pricing + supplier insights"],
    languages: { JavaScript: 125882, HTML: 71533, CSS: 57405, Python: 45418 },
  },
  {
    name: "Pothole Detection", repo: "pothole-detention-android-app", domain: "On-device vision", note: "Road awareness, on the device.",
    concept: "A native Android camera application that runs a custom YOLOv8 model through TensorFlow Lite to identify potholes. It preprocesses frames, filters duplicate detections with non-maximum suppression, and renders aligned bounding-box overlays without cloud inference.",
    stack: ["Kotlin", "CameraX", "TensorFlow Lite", "YOLOv8", "Custom NMS"],
    pipeline: ["CameraX frames", "Resize → TFLite inference → NMS", "Scaled pothole overlays"],
    languages: { Kotlin: 12011, XML: 2322 },
  },
  {
    name: "Campus Connect", repo: "CampusConnect", image: "/images/campus-connect.webp", world: "campus", medium: "Android · Discovery", domain: "Campus", note: "Find the people who have been there.",
    concept: "A native Android campus-discovery concept for finding students and faculty with overlapping research interests or placement experience. Databricks Genie extracts candidate names from a query and the app resolves them against bundled offline profile datasets.",
    stack: ["Kotlin · Jetpack Compose", "Python", "Databricks Genie", "Bundled JSON datasets"],
    pipeline: ["Research / placement query", "Genie candidate extraction", "Local dataset matching → profile cards"],
    languages: { Kotlin: 417410, Python: 39676, PLpgSQL: 1696 },
    credit: "This portfolio repository is a fork of k-anupam-sharma/CampusConnect. GitHub lists k-anupam-sharma and rhoggs-bot-test-account in its contributor history. Fork ownership alone does not establish authorship or a specific contribution by Kartikey.",
  },
];
const pinned = ["Vsence", "CampusConnect", "AI-Powered-SME-Growth-Advisor"];
export const isPinned = (project: Pick<Project, "repo">) => pinned.includes(project.repo);

export function getReview(project: Pick<Project, "repo">) {
  const review = reviews[project.repo];
  if (!review) return undefined;
  return { ...review, score: review.userValue + review.design + review.reproduce + review.validation };
}

export function byReadmeEvidence(a: Project, b: Project) {
  const left = getReview(a), right = getReview(b);
  return (right?.score ?? -1) - (left?.score ?? -1)
    || (right?.validation ?? -1) - (left?.validation ?? -1)
    || (right?.reproduce ?? -1) - (left?.reproduce ?? -1)
    || a.name.localeCompare(b.name, "en");
}

export const projects = [...catalog].sort((a, b) => {
  const ai = pinned.indexOf(a.repo), bi = pinned.indexOf(b.repo);
  if (ai >= 0 || bi >= 0) return (ai < 0 ? Infinity : ai) - (bi < 0 ? Infinity : bi);
  return byReadmeEvidence(a, b);
});

export const projectNumber = (p: Project) => String(projects.indexOf(p) + 1).padStart(2, "0");
export const github = (project: Pick<Project, "repo">) => `https://github.com/Kartikey-varshney206/${project.repo}`;
