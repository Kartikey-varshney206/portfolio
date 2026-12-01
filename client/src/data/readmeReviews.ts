export type ReadmeEvidence = {
  userValue: number; design: number; reproduce: number; validation: number;
  why: string; limit: string; source: string;
};

// Assessments of the full repository READMEs, not independent runtime benchmarks.
function review(repo: string, points: [number, number, number, number], why: string, limit: string): [string, ReadmeEvidence] {
  const [userValue, design, reproduce, validation] = points;
  return [repo, { userValue, design, reproduce, validation, why, limit,
    source: `https://github.com/Kartikey-varshney206/${repo}#readme` }];
}

export const reviews: Record<string, ReadmeEvidence> = Object.fromEntries([
  review('Vsence', [2, 3, 3, 0],
    'The README follows a camera frame from offline YOLOv8 detection to spatial audio, then explains the separate vision-to-speech path. Android build steps, API-key setup and example voice commands make both paths concrete.',
    'The demo links are placeholders. There is no documented test procedure or measured result.'),
  review('CampusConnect', [2, 3, 3, 0],
    'A research or placement query becomes a list of people: Databricks returns candidate names, and the app matches them to bundled profiles. The README lists SDK requirements and Android Studio, Databricks and Supabase setup.',
    'There is no demo, sample match or test result. The score describes the fork’s documentation, not individual authorship.'),
  review('AI-Powered-SME-Growth-Advisor', [2, 3, 3, 0],
    'Three workflow diagrams connect pricing and cash flow questions to CSV data, SQLite and KPI-based advisory logic. Separate startup commands cover the backend and frontend.',
    'There is no worked example of an advisory response, test result or evaluation against actual business outcomes.'),
  review('plattAR---AR-Menu-Service', [2, 3, 3, 0],
    'The README traces the diner’s path from a QR code to a 3D dish, explains the viewer and cart, and supplies setup commands, an eleven-dish dataset and a menu JSON example.',
    'It does not include a demo artifact, a test procedure or measured results on supported devices.'),
  review('blind_stick', [2, 3, 3, 1],
    'A 3×3 grid turns object locations into spoken warnings. Named training photos and sample training output show what the face-recognition setup expects and returns.',
    'Accuracy and latency are not reported. Raspberry Pi deployment is on the roadmap, not demonstrated in the README.'),
  review('Manus-AI', [2, 3, 3, 1],
    'The README maps the Android assistant to its specialist agents, explains how synthetic business data moves through the backend, and gives setup commands alongside a prebuilt debug APK.',
    'Live collection calling is marked untested. The README does not give a repeatable evaluation or measurable test results.'),
  review('Anveshak-SIH', [2, 3, 3, 2],
    'The README traces synthetic records into a graph. Its FIR-1024 walkthrough follows a connecting path and shows what changes when a node is removed, giving the reader a specific result to inspect.',
    'It does not explain all backend dependency installation steps or how the example’s 94% confidence figure was calculated.'),
  review('agentic-evolution', [2, 3, 3, 2],
    'The README explains how agents are scored against known answers, how workflow changes can be rolled back, and how to configure providers. A deterministic ten-task benchmark gives the reader an evaluation to run.',
    'It provides the benchmark command, not the scores, sample answers or a screenshot of an actual run.'),
  review('Hack-Attack-CD', [2, 3, 3, 0],
    'The README follows a request for proposals through document parsing, OCR fallbacks and workload scoring to a team plan. Setup identifies the branch, Node versions and environment settings.',
    'It does not show a completed team plan produced by the system, a test procedure or measured results.'),
  review('pothole-detention-android-app', [2, 3, 2, 0],
    'The README traces CameraX frames through on-device inference, duplicate-box filtering and scaled overlays. It includes Android Studio setup but no sample image to try.',
    'There are no example detections, accuracy results or repeatable evaluation procedure in the README.'),
]);
