import { projects, type Project } from "../data/projects";

export type SkillEvidence = { repo: string; detail: string };
export type SkillDomain = {
  id: string;
  name: string;
  label: string;
  aliases: string[];
  note: string;
  technologies: string[];
  capabilities: string[];
  projects: SkillEvidence[];
  boundary: string;
  selfReported?: { technology: string; detail: string }[];
};

// Explicit associations only: sharing Python, React, or another tool does not establish evidence.
// Project descriptions and credits remain canonical in data/projects.ts; no proficiency scores.
export const domains: SkillDomain[] = [
  {
    id: "ai-agents", name: "AI / ML", label: "AI & agent systems",
    aliases: ["AI", "ML", "AI/ML", "agents", "agent systems", "multi-agent"],
    note: "Route a question, coordinate specialists, and make the reasoning inspectable.",
    technologies: ["Python", "FastAPI", "NVIDIA NIM", "Nemotron", "Databricks", "Anakin", "Bolna", "ElevenLabs"],
    capabilities: [
      "Business-assistant orchestration: a Boss Agent routes owner queries to five specialists using sales, stock, supplier, and receivables context.",
      "Connect advisory, competitor-price research, estimated what-if scenarios, and voice workflows to a native Android interface.",
      "Explore agent collaboration and debate, mutation and selection, and execution-graph changes with A/B testing and rollback in an experimental framework.",
    ],
    projects: [
      { repo: "Manus-AI", detail: "Vyapaar AI documents specialist routing, business-data context, estimated simulations, and integrated voice workflows." },
      { repo: "agentic-evolution", detail: "Agentic Evolution documents collaborative reasoning, evaluation, and revisable agent workflows." },
      { repo: "Hack-Attack-CD", detail: "Workforce Intelligence uses NIM document vision and multi-agent advisory for team planning." },
    ],
    boundary: "Hackathon and experimental project designs, not validated business outcomes or production reliability claims. What-if outputs are estimates.",
    selfReported: [
      { technology: "Machine-learning foundations", detail: "User-reported knowledge includes logistic regression, linear regression, K-means, random forest, decision tree, and time-series methods; data cleaning; and feature selection / dimensionality reduction." },
      { technology: "Deep learning", detail: "User-reported knowledge includes CNN, RNN, and ANN architectures." },
    ],
  },
  {
    id: "computer-vision", name: "Computer vision", label: "Computer vision",
    aliases: ["vision", "CV", "on-device vision", "object detection"],
    note: "Turn camera frames into detections, useful context, and accessible feedback.",
    technologies: ["YOLOv8", "OpenCV", "TensorFlow Lite", "CameraX", "DeepFace", "Facenet512", "OCR", "NVIDIA NIM · Llama Vision"],
    capabilities: [
      "Build an on-device detection pipeline: CameraX capture, frame resizing, TensorFlow Lite inference, non-maximum suppression, and aligned bounding-box overlays.",
      "Combine local object detection and spatial audio with cloud scene reasoning, OCR, and voice-led guidance in an assistive Android concept.",
      "Use camera-based object, face, text, and traffic-light recognition to prioritize spoken alerts in a local smart-stick vision concept.",
    ],
    projects: [
      { repo: "pothole-detention-android-app", detail: "Pothole Detection documents custom YOLOv8/TFLite inference, duplicate filtering, and scaled overlays without cloud inference." },
      { repo: "Vsence", detail: "VSense combines on-device detection, spatial audio, OCR, facial recognition, and cloud-assisted scene description." },
      { repo: "blind_stick", detail: "Smart Blind Stick documents local object, face, text, and traffic-light recognition with prioritized audio." },
    ],
    boundary: "These are documented capabilities, not independently measured accuracy, latency, safety, or accessibility validation.",
  },
  {
    id: "xr", name: "AR / VR", label: "XR · spatial web",
    aliases: ["XR", "AR", "VR", "AR VR", "AR/VR", "web AR", "3D", "spatial web", "plattAR"],
    note: "Bring a 3D restaurant menu into the browser—and onto the table.",
    technologies: ["React 19", "TypeScript", "Google Model Viewer", "Vite", "Tailwind CSS", "Web AR", "3D models"],
    capabilities: [
      "Create a browser-based menu that connects dish browsing to interactive 3D food models.",
      "Use Google Model Viewer to connect model viewing with phone-camera AR previews, without requiring a dedicated app installation.",
      "Structure the spatial-web experience as a React and TypeScript interface: browse a dish, load its model, then preview it on a table.",
    ],
    projects: [
      { repo: "plattAR---AR-Menu-Service", detail: "plattAR is the explicit evidence for browser AR and 3D food-model viewing; it is not evidence of a shipped VR application." },
    ],
    boundary: "XR here means documented web AR / 3D through plattAR. The legacy AR / VR label is retained for discovery; the curated archive does not document VR shipping or Unity development.",
  },
  {
    id: "android", name: "Android", label: "Native Android & apps",
    aliases: ["app dev", "app development", "native Android", "mobile", "Android Studio"],
    note: "Connect native interfaces to camera intelligence, business agents, and local data.",
    technologies: ["Kotlin", "Jetpack Compose", "CameraX", "TensorFlow Lite", "Android", "Databricks Genie", "Bundled JSON datasets"],
    capabilities: [
      "Build Kotlin / Jetpack Compose app experiences for a business assistant and a campus-discovery concept.",
      "Connect a native camera interface to on-device YOLOv8/TFLite inference and render detections in the correct screen coordinates.",
      "Resolve Genie-extracted candidate names against bundled offline profiles in Campus Connect; distinguish a forked reference from evidence of individual authorship.",
      "Combine camera and voice input with spoken guidance, spatial audio, spatial memory, and fall-triggered SOS features described by VSense.",
    ],
    projects: [
      { repo: "Manus-AI", detail: "Vyapaar AI documents a Kotlin / Jetpack Compose client backed by specialist business agents." },
      { repo: "Vsence", detail: "VSense documents a native assistive Android app with camera, voice, spatial audio, and Telegram SOS workflows." },
      { repo: "pothole-detention-android-app", detail: "Pothole Detection documents native camera capture, on-device inference, and overlay rendering." },
      { repo: "CampusConnect", detail: "Campus Connect is a forked Android discovery concept using Compose, Genie, and bundled JSON profiles; ownership alone does not establish Kartikey’s contribution." },
    ],
    boundary: "Repository-described app capabilities are not evidence of app-store release, active users, or independently verified deployment. Campus Connect retains its upstream attribution.",
  },
  {
    id: "full-stack", name: "Full-stack", label: "Web & full-stack",
    aliases: ["web", "full stack", "frontend", "backend", "APIs", "dashboard"],
    note: "Connect the interface, service layer, and the information people need to act.",
    technologies: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Vite", "Python", "FastAPI", "SQLite", "Streamlit"],
    capabilities: [
      "Build React-based interfaces for spatial menus and workforce planning, including document-to-team workflows and workload boards.",
      "Connect a FastAPI-backed SME dashboard to cashflow visibility, pricing intelligence, supplier advisory, and KPI-based conversational advice.",
      "Bridge native Android interfaces and Python / FastAPI business-agent services; use Streamlit for an experimental agent-workflow interface.",
    ],
    projects: [
      { repo: "AI-Powered-SME-Growth-Advisor", detail: "SME Growth Advisor documents a JavaScript / HTML / CSS dashboard, FastAPI, SQLite, and KPI-based conversational advice—not deployed Gemma inference." },
      { repo: "Hack-Attack-CD", detail: "Workforce Intelligence connects React / Vite screens to Python-supported document analysis and team planning." },
      { repo: "plattAR---AR-Menu-Service", detail: "plattAR documents a React 19 / TypeScript spatial-web interface." },
      { repo: "Manus-AI", detail: "Vyapaar AI connects a native client to Python / FastAPI agent services." },
    ],
    boundary: "These links establish the described interface/service combinations—not scale, security certification, uptime, or production operations.",
  },
  {
    id: "hardware-edge", name: "Hardware / IoT", label: "Hardware & edge",
    aliases: ["hardware", "edge", "IoT", "Raspberry Pi", "Raspberry Pi 4", "Arduino", "Arduino UNO Q"],
    note: "Software that senses its surroundings—with hardware claims kept precise.",
    technologies: ["Raspberry Pi 4", "Python", "OpenCV", "YOLOv8", "Local camera vision", "Audio feedback"],
    capabilities: [
      "Design a local camera-to-feedback pipeline for an assistive smart-stick concept: detect obstacles, recognize known faces, read text, and identify traffic lights.",
      "Prioritize nearby hazards through a spatial grid and spoken alerts. Smart Blind Stick’s documentation names Raspberry Pi 4 as its target.",
      "Work at the edge in software as well: Pothole Detection runs its camera model on Android without cloud inference. This is phone-side inference, not evidence of a microcontroller build.",
    ],
    projects: [
      { repo: "blind_stick", detail: "Smart Blind Stick explicitly targets Raspberry Pi 4 in its documentation. A working physical deployment has not been independently confirmed." },
      { repo: "pothole-detention-android-app", detail: "Pothole Detection is evidence for Android on-device inference only—not Raspberry Pi or Arduino hardware." },
    ],
    selfReported: [
      { technology: "Arduino UNO Q", detail: "Self-reported hardware experience. No explicit Arduino UNO Q implementation is documented in the curated project archive; the Raspberry Pi project must not be treated as evidence for it." },
    ],
    boundary: "Raspberry Pi 4 is a documented hardware target, not a verified physical deployment. Arduino UNO Q is self-reported and has no project-evidence link here. These are separate claims.",
  },
  {
    id: "data", name: "Data", label: "Data & knowledge systems",
    aliases: ["analytics", "data engineering", "knowledge graphs", "graph analytics", "datasets", "lakehouse"],
    note: "Make records traceable, connect entities, and turn context into useful decisions.",
    technologies: ["Python", "Databricks Lakehouse", "NetworkX", "Neo4j adapter", "SQLite", "Databricks Genie", "JSON"],
    capabilities: [
      "Model synthetic crime records through Bronze → Silver → Gold processing, entity extraction, and a provenance-aware knowledge graph.",
      "Use graph analytics and explainable leads to support an investigation concept, including a what-if investigation simulator.",
      "Connect structured business records to dashboard aggregation and advisory; match query-extracted candidate names against bundled profile datasets in a forked campus reference.",
    ],
    projects: [
      { repo: "Anveshak-SIH", detail: "CrimeGraph AI documents synthetic datasets, Lakehouse stages, entity extraction, NetworkX analytics, and a Neo4j adapter." },
      { repo: "AI-Powered-SME-Growth-Advisor", detail: "SME Growth Advisor connects business records, SQLite, and dashboard aggregation to cashflow, pricing, and supplier insights." },
      { repo: "CampusConnect", detail: "Campus Connect demonstrates the documented Genie-to-bundled-dataset matching concept in a forked repository; individual contribution is not established." },
    ],
    boundary: "CrimeGraph AI uses synthetic input data; operational police use is not verified. A dataset or platform mention is not a claim of production-scale data engineering.",
  },
];

export function evidenceProject(evidence: SkillEvidence): Project | undefined {
  return projects.find(project => project.repo === evidence.repo);
}

const normalizeSkill = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export function skillMatches(domain: SkillDomain, query: string): boolean {
  const words = normalizeSkill(query).split(" ").filter(Boolean);
  const text = normalizeSkill([domain.name, domain.label, ...domain.aliases, domain.note,
    ...domain.technologies, ...domain.capabilities, domain.boundary,
    ...(domain.selfReported ?? []).flatMap(item => [item.technology, item.detail]),
    ...domain.projects.flatMap(item => [evidenceProject(item)?.name ?? "", item.detail]),
  ].join(" "));
  return words.every(word => text.includes(word));
}

export function selfReportedMatch(domain: SkillDomain, query: string) {
  const key = normalizeSkill(query);
  return key ? domain.selfReported?.find(item => normalizeSkill(item.technology).includes(key)) : undefined;
}
