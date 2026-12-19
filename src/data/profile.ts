export interface SiteConfig {
  siteUrl: string;
  portfolioRepoUrl: string;
  lastUpdated: string;
}

export interface ProfileInfo {
  name: string;
  handle: string;
  role: string;
  subheadline: string;
  location: string;
  timeZone: string;
  usn: string;
  email: string;
  phone: string;
  resumePdfUrl: string;
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
  kaggleUrl: string;
  leetcodeUrl: string;
  leetcodeHandle: string;
  leetcodeSolved: string;
  bio: string[];
}

export interface CredibilityItem {
  label: string;
  detail: string;
  href: string;
}

export interface SpecTabs {
  problem: string;
  architecture: string;
  evaluation: string;
  limitations: string;
}

export interface EvaluationTable {
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface ProjectCaseStudy {
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  category:
    | "Applied AI & ML"
    | "Distributed Systems"
    | "Low-Level & Security"
    | "Community & Full-Stack";
  ownership: string;
  outcome: string;
  stack: string[];
  fullStack: string[];
  repoUrl: string;
  demoUrl?: string;
  referenceUrl?: string;
  referenceLabel?: string;
  featured: boolean;
  spec: SpecTabs;
  caseStudy: {
    overview: string;
    myRole: string;
    tradeOff: string;
    evalTable?: EvaluationTable;
    limitationsList: string[];
    nextSteps: string[];
  };
}

export interface ExperienceEntry {
  company: string;
  role: string;
  timeline: string;
  location: string;
  summary: string;
  bullets: string[];
  stack: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  timeline: string;
  grade: string;
  details: string;
  highlights: string[];
}

export interface FeaturedTalk {
  title: string;
  role: string;
  speakers: string;
  venue: string;
  summary: string;
  pressUrl: string;
  videoUrl: string;
}

export interface WritingNote {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  stage: "Evergreen" | "Budding";
  category: "Systems" | "Security" | "Architecture" | "Evaluation";
  date: string;
  readTime: string;
  tags: string[];
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface OffClockSpec {
  label: string;
  value: string;
  detail: string;
}

export const siteConfig: SiteConfig = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sumukhaupadhyaya.dev",
  portfolioRepoUrl: "https://github.com/overclocked-2124/sumukha-portfolio",
  lastUpdated: "Nov 2026",
};

export const profile: ProfileInfo = {
  name: "Sumukha Upadhyaya",
  handle: "overclocked-2124",
  role: "Software & AI Systems Engineer",
  subheadline:
    "2x Software Engineering Intern at Auxia shipping backend, full-stack TypeScript/Kotlin, and applied AI systems in Bengaluru. Pursuing a B.E. in Information Science at RV College of Engineering (9.69 CGPA) concurrently with a BS in Data Science at IIT Madras (9.15 GPA).",
  location: "Bengaluru, IN",
  timeZone: "Asia/Kolkata",
  usn: "1RV24IS130",
  email: "sumukhaupadhyaya@gmail.com",
  phone: "+91 98440 29396",
  resumePdfUrl: "/resume/Sumukha_Upadhyaya_Resume.pdf",
  githubUrl: "https://github.com/overclocked-2124",
  githubHandle: "overclocked-2124",
  linkedinUrl: "https://www.linkedin.com/in/sumukhaupadhyaya/",
  kaggleUrl: "https://www.kaggle.com/overclocked2124",
  leetcodeUrl: "https://leetcode.com/u/sumukha-upadhyaya-chintu/",
  leetcodeHandle: "sumukha-upadhyaya-chintu",
  leetcodeSolved: "279 Solved (87 Easy, 178 Med, 14 Hard)",
  bio: [
    "I am an Information Science undergraduate at R.V. College of Engineering (9.69 CGPA through 4th Semester) concurrently completing a BS in Data Science at IIT Madras (9.15 GPA).",
    "Across two internships at Auxia and one at FindInbox, I have worked on object-level access control with zero-downtime database rollouts, BigQuery self-serve ingestion RPCs, shared-contract CRM integrations, and CI merge gates.",
    "Outside internship work, I build low-level Linux security tooling in C, stateful gRPC services in Kotlin, and adaptive hardware verification harnesses, and serve as Vice President of Coding Club RVCE.",
  ],
};

export const credibilityStrip: CredibilityItem[] = [
  {
    label: "2x SWE Intern, Auxia",
    detail: "Object-level ACL, CRM integrations & BigQuery ingestion RPCs",
    href: "#experience",
  },
  {
    label: "VP, Coding Club RVCE",
    detail: "87-star Bootkit co-maintainer · Clone Quest (~180 students)",
    href: "#experience",
  },
  {
    label: "Ullman Fireside Co-Moderator",
    detail: "AI & careers chat with Turing Laureate Jeffrey D. Ullman",
    href: "#writing",
  },
];

export const projects: ProjectCaseStudy[] = [
  {
    slug: "chipcheck",
    title: "ChipCheck (ActiveQual)",
    subtitle: "Safety-Constrained Adaptive Hardware Fuzzing Testbench",
    year: "2026",
    category: "Applied AI & ML",
    ownership: "Sole Author · Control Plane, Planners & Console",
    outcome:
      "TPE and GP-BO planners hit 83%–99% discovery within 30–50 simulated episodes vs. 25%–39% random baseline on precursor fault islands.",
    stack: ["Python", "Optuna TPE / GP-BO", "Next.js", "SQLite"],
    fullStack: [
      "Python 3.12",
      "Optuna TPE",
      "Torch GP-BO",
      "Next.js",
      "SQLite",
      "Serial HIL Emulator",
    ],
    repoUrl: "https://github.com/overclocked-2124/ChipCheck",
    featured: true,
    spec: {
      problem:
        "Embedded devices frequently pass isolated subsystem checks yet brown out or lock up under rare combinations of rail voltage, peripheral load, and timing. Exhaustive physical grid sweeps exceed practical bench experiment budgets.",
      architecture:
        "Split execution into two isolated Python processes plus a Next.js console: a control plane hosting stateless propose() planners (Random, TPE, GP-BO) and a separate bench controller sharing one deterministic safety-rule library so hardware rails shut down cleanly if the control plane stalls.",
      evaluation:
        "Benchmarked across 1,220 simulated fault points on 4 failure modes (500 campaigns for Random/TPE, 120 for GP-BO). On gradient-island benchmarks (B1a/B1b/B1w), TPE beat random with log-rank p < 0.0001 (99% vs. 39% by episode 50 on B1w).",
      limitations:
        "All published numbers come from simulated fault landscapes and an MCU emulator—not physical silicon. On B2 (zero-precursor cliff resets), TPE performed worse than random (p = 0.004) by over-exploiting healthy-looking regions.",
    },
    caseStudy: {
      overview:
        "ChipCheck (ActiveQual) accepts a declarative test contract specifying controllable power rails, measurable telemetry, legal operating bounds, hard safety cutoffs, and failure oracles. Rather than sweeping fixed voltage grids blindly, stateless Bayesian and Tree-structured Parzen Estimator planners select the next informative operating point while deterministic bench-side safety checks enforce hardware survival.",
      myRole:
        "Authored the 10-part High-Level Design specification, stateless planner interface, two-process control/bench safety split, benchmark simulator suite (B1a, B1b, B1w, B2), unittest suite, and Next.js operator console.",
      tradeOff:
        "Evaluated running a single monolithic service vs. separating the control plane from the bench controller across a pull-based boundary with a shared safety validator. Chose two processes so a stalled optimizer or HTTP timeout never holds an energized rail at an unsafe voltage.",
      evalTable: {
        caption:
          "Discovery Rate Within 30 / 50 Episodes (1,220-point simulated OLED/LED space: 500 campaigns Random & TPE; 120 campaigns GP-BO)",
        columns: ["Benchmark", "Failure Shape", "Random", "Optuna TPE", "GP-BO"],
        rows: [
          [
            "B1a",
            "Gradient island (~3.25 V), partial precursor",
            "11% / 18%",
            "39% / 72%",
            "62% / 86%",
          ],
          [
            "B1b",
            "Gradient island, precursor in target state only",
            "11% / 18%",
            "35% / 65%",
            "28% / 41%",
          ],
          [
            "B1w",
            "Wider gradient island (11 failing points)",
            "25% / 39%",
            "83% / 99%",
            "91% / 98%",
          ],
          [
            "B2",
            "Cliff reset with zero precursor (3.15–3.18 V)",
            "17% / 29%",
            "14% / 20% (p=0.004)",
            "15% / 22%",
          ],
        ],
      },
      limitationsList: [
        "Benchmark results reflect simulated failure surfaces and MCU emulation rather than measured runs on physical hardware.",
        "Zero-precursor cliff faults (B2) violate smoothness priors, causing TPE to lag uniform random sampling (14% vs. 17% at 30 episodes).",
        "Real serial bench control (--mode serial) is validated against the emulator; hardware-in-the-loop calibration on physical benches remains pending.",
      ],
      nextSteps: [
        "Hybridize random exploration bursts with precursor-aware acquisition so cliff faults avoid local exploitation traps.",
        "Capture baseline vs. adaptive wall-clock discovery logs on a physical 3-rail ESP32 DUT bench.",
      ],
    },
  },
  {
    slug: "velocell",
    title: "VeloCell",
    subtitle: "Cloud-First Stateful Real-Time Chat Engine over gRPC",
    year: "2026",
    category: "Distributed Systems",
    ownership: "Sole Author · Backend Architecture & CLI Client",
    outcome:
      "Enforces Write-First transactional PostgreSQL durability prior to bounded coroutine stream fan-out with zero duplicate writes on network retries.",
    stack: ["Kotlin", "Spring Boot 4", "gRPC / Protobuf", "PostgreSQL"],
    fullStack: [
      "Kotlin",
      "Spring Boot 4",
      "gRPC (HTTP/2)",
      "Protocol Buffers",
      "Kotlin Coroutines",
      "PostgreSQL",
      "H2 Test Suite",
    ],
    repoUrl: "https://github.com/overclocked-2124/VeloCell",
    featured: true,
    spec: {
      problem:
        "Raw Pub/Sub brokers (MQTT or ephemeral Redis Pub/Sub) drop in-flight messages during 50ms client disconnects, lack an ordered system of record for room history, and expose no per-room membership authorization.",
      architecture:
        "Chose a Slack-style Cloud-First stateful gRPC architecture over edge-first delivery. Separates unary history pulls (GetRoomHistory) from live bidirectional HTTP/2 streams (ConnectStream) and enforces Write-First, Broadcast-Second inside a @Transactional PostgreSQL boundary before fanning out through bounded ConcurrentHashMap coroutine channels.",
      evaluation:
        "Verified via automated H2 (PostgreSQL compatibility mode) test suites covering happy-path persistence, duplicate client UUID idempotency rejection, non-member authorization errors, stale session eviction, and slow-consumer channel buffer overflow eviction.",
      limitations:
        "Scoped intentionally as a single-node architectural proof: wires use trusted sender_id (no JWT interceptor yet), session registry lives in single-JVM heap rather than Redis cross-node pub/sub, TLS is plaintext locally, and history queries return a fixed top-50 window.",
    },
    caseStudy: {
      overview:
        "VeloCell is a real-time team chat backend modeled on Slack's Cloud-First durability guarantees. Incoming ClientEvent frames on a multiplexed gRPC ConnectStream are validated for sender and room membership, committed to PostgreSQL using client-generated UUID primary keys for idempotency, and fanned out exclusively to online room subscribers via bounded Kotlin Coroutine channels.",
      myRole:
        "Designed the velocell.proto 5-RPC contract, Spring Boot 4 server, JPA schema (User, Room, Membership, Message), bounded in-memory VeloCellRegistry session manager, terminal coroutine CLI client, and H2 integration test suite.",
      tradeOff:
        "Opted for bounded per-user Channel<ServerEvent> buffers that evict slow consumers instead of unbounded queues, trading slow-client session drop/reconnect against JVM OOM protection under bursty room fan-out.",
      evalTable: {
        caption: "Protobuf Service Surface (velocell.proto) & Verification Matrix",
        columns: ["RPC / Suite", "Pattern", "Contract & Verified Behavior"],
        rows: [
          ["GetOrCreateUser", "Unary RPC", "Idempotent user creation by username"],
          ["CreateRoom / JoinRoom", "Unary RPCs", "Room upsert & persisted PostgreSQL membership"],
          [
            "GetRoomHistory",
            "Unary RPC",
            "Fetches last 50 persisted messages off-stream so bulk history never starves live delivery",
          ],
          [
            "ConnectStream",
            "Bidi-Stream",
            "Write-First @Transactional insert + UUID PK dedup prior to ConcurrentHashMap fan-out",
          ],
          [
            "MessageProcessorTest / RegistryTest",
            "H2 Suite",
            "Verifies duplicate-UUID no-op, non-member block, stale eviction & full-buffer drop",
          ],
        ],
      },
      limitationsList: [
        "Authentication: Trusts wire sender_id; requires a gRPC ServerInterceptor validating signed JWTs before production exposure.",
        "Single-Node State: In-memory ConcurrentHashMap registry limits deployment to one instance until backed by Redis pub/sub cross-node fan-out.",
        "History Pagination & TLS: Fixed 50-message history window needs cursor pagination, and plaintext gRPC needs TLS termination.",
      ],
      nextSteps: [
        "Add JWT auth interceptor and Micrometer P99 fan-out latency histograms.",
        "Introduce cursor-based history pagination and Redis multi-node broadcast.",
      ],
    },
  },
  {
    slug: "overwatch-userspace-edr",
    title: "Overwatch — Userspace EDR",
    subtitle: "Kernel-Free Linux Syscall Tracer & Forensic Memory Inspector in C",
    year: "2026",
    category: "Low-Level & Security",
    ownership: "Sole Author · Featured on Resume PDF",
    outcome:
      "Intercepts syscall entry/exit double-stops, decodes x86_64 System V ABI registers, and reconstructs cross-process strings and sockaddr structs strictly in userspace.",
    stack: ["C", "Linux ptrace", "x86_64 ABI", "POSIX"],
    fullStack: ["C", "Linux ptrace", "x86_64 System V ABI", "POSIX", "GNU Make"],
    repoUrl: "https://github.com/overclocked-2124/Overwatch-OS-EDR",
    featured: true,
    spec: {
      problem:
        "Kernel-based EDR modules (LKMs) risk panicking the host OS on a bad pointer and are disallowed inside restricted or container environments where userspace inspection must suffice.",
      architecture:
        "Built a 4-stage ptrace supervisor in modular C (tracer, decoder, memory, enforcer). Chose PTRACE_PEEKDATA word-by-word userspace memory reads and PTRACE_GETREGS over eBPF so binaries work on stock Linux hosts without CAP_BPF or kernel headers, accepting per-syscall context-switch overhead as the trade-off.",
      evaluation:
        "Verified via automated test targets covering suspicious file opens (/etc/shadow, ~/.ssh), /tmp and /dev/shm payload executions, netcat invocations, /proc/pid/mem access attempts, and reverse-shell connections to ports 4444, 5555, and 31337.",
      limitations:
        "Educational single-PID prototype: does not follow child processes across fork/clone/vfork, ACTION_BLOCK is a logged stub (RAX not rewritten), x86_64 Linux syscall table is hardcoded, and word-by-word PTRACE_PEEKDATA reads add latency under high syscall rates.",
    },
    caseStudy: {
      overview:
        "Project Overwatch is a userspace Endpoint Detection and Response monitor written in C. A parent tracer attaches to a spawned or running tracee using ptrace(PTRACE_SETOPTIONS, PTRACE_O_TRACESYSGOOD), synchronizes syscall entry and exit double-stops, decodes x86_64 System V ABI registers (orig_rax, rdi, rsi, rdx, r10, r8, r9, rax), reconstructs child-space strings and sockaddr structures safely, and runs heuristic threat rules.",
      myRole:
        "Built the complete C codebase from scratch (watchtower.h, tracer.c, decoder.c, memory.c, enforcer.c, Makefile) and security rule set.",
      tradeOff:
        "Selected ptrace in userspace instead of kernel modules or eBPF so zero kernel code or privileged verifier assumptions are required, consciously accepting double-stop context switches and single-PID scope.",
      limitationsList: [
        "No Descendant Tracing: Processes spawning children via fork, clone, or vfork escape monitoring.",
        "Non-Enforcing Block Action: ACTION_BLOCK logs detections without mutating orig_rax to abort syscalls mid-flight.",
        "Platform & Overhead: Hardcoded to x86_64 Linux ABI; word-aligned PTRACE_PEEKDATA calls degrade throughput on I/O-heavy targets.",
      ],
      nextSteps: [
        "Set PTRACE_O_TRACEFORK / PTRACE_O_TRACECLONE options to track process trees across an epoll loop.",
        "Benchmark userspace ptrace latency directly against a minimal seccomp-unotify or eBPF tracepoint baseline.",
      ],
    },
  },
  {
    slug: "rvce-coding-bootkit",
    title: "RVCE-Coding-Bootkit & Clone Quest",
    subtitle: "87-Star Open-Source CS Knowledge Base & Legacy Modernization Competition",
    year: "2025–2026",
    category: "Community & Full-Stack",
    ownership: "Co-Maintainer (with 2 Peers) & Competition Co-Lead",
    outcome:
      "Bootkit reached 87 GitHub stars and 18 forks; Clone Quest 2025 engaged ~180 first-year students (~50 teams) via automated repo locks and weekly 100-point rubric evaluations.",
    stack: ["TypeScript", "Next.js", "GitHub Workflows", "CS Curriculum"],
    fullStack: [
      "TypeScript",
      "Next.js",
      "GitHub API / Repo Locks",
      "Curriculum Design",
    ],
    repoUrl: "https://github.com/codingclubrvce/RVCE-Coding-Bootkit",
    referenceUrl: "https://codingclubrvce.com/events/clone-quest-2025",
    referenceLabel: "Clone Quest Event",
    featured: true,
    spec: {
      problem:
        "Incoming CS undergraduates struggled with fragmented setup guides across languages and tools, while running a 3-week modernization marathon for ~50 freshman teams created coordination and deadline-enforcement bottlenecks.",
      architecture:
        "Co-maintained a structured 21-folder open-source curriculum (DSA, OS/DBMS, Networks, AI/ML, Git, React, Cloud-DevOps) paired with a custom Clone Quest competition workflow managing problem statements, automated deadline repository locks, and weekly 100-point judging rubrics.",
      evaluation:
        "Organic adoption reached 87 GitHub stars and 18 forks on codingclubrvce/RVCE-Coding-Bootkit; Clone Quest 2025 ran end-to-end over 3 weeks across ~180 students (~50 teams) porting legacy PHP/C codebases into modern full-stack apps.",
      limitations:
        "Open-source curriculum content requires periodic syllabus synchronization by incoming club leads, and deadline-lock scripts assume uniform GitHub fork naming conventions from participating teams.",
    },
    caseStudy: {
      overview:
        "As Vice President and Core Team member of Coding Club RVCE, I co-maintain RVCE-Coding-Bootkit alongside Vivaan Hooda and Vidisha Dewan and co-led Clone Quest 2025—challenging first-year teams to modernize legacy PHP/C open-source repositories over three progressive milestones.",
      myRole:
        "Co-authored and curate curriculum tracks across 21 resource domains on RVCE-Coding-Bootkit; co-designed Clone Quest 2025 rules, 100-point weekly rubric criteria, and automated repository deadline locking workflows.",
      tradeOff:
        "Organized Bootkit as plain, folder-scoped Markdown modules directly on GitHub rather than gating content behind a custom LMS database, trading quiz analytics for zero-friction cloning, PR contributions, and searchability.",
      limitationsList: [
        "Three-maintainer volunteer cadence creates drift risk across fast-moving ecosystem topics (Cloud-DevOps, React).",
        "Automated repo-lock checks rely on student teams adhering to starter template conventions.",
      ],
      nextSteps: [
        "Publish automated broken-link checks in CI across all 21 Bootkit modules.",
        "Open-source the cleaned competition judging rubric alongside post-event retrospectives.",
      ],
    },
  },
  {
    slug: "project-bagh",
    title: "Project BAGH (SentinelSound)",
    subtitle: "20kHz Edge Acoustic Telemetry & Poaching Classification Pipeline",
    year: "2026",
    category: "Applied AI & ML",
    ownership: "Team Lead · Embedded Capture, MFCC Pipeline & Next.js Console",
    outcome:
      "Captures 20kHz PCM audio over 1Mbps Serial, extracts 26 MFCC features (96%+ reported offline classifier accuracy), and streams WAV evidence and GPS alerts to Supabase.",
    stack: ["Arduino", "Python / librosa", "scikit-learn", "Next.js"],
    fullStack: [
      "Arduino Uno + MAX4466",
      "Python",
      "librosa (26 MFCC)",
      "scikit-learn",
      "Supabase",
      "Next.js",
    ],
    repoUrl: "https://github.com/overclocked-2124/Project-BAGH-Poaching-Detection",
    featured: false,
    spec: {
      problem:
        "Default 9600-baud microcontroller serial links clip or drop acoustic transients, preventing low-cost edge sensors from capturing gunshot signatures.",
      architecture:
        "Configured an Arduino Uno + MAX4466 electret mic to burst raw samples at 1,000,000 baud (20kHz sample rate) into a Python listener extracting 26 MFCC statistics (13 means + 13 standard deviations) for Logistic Regression classification before pushing alerts and .wav clips to Supabase Storage.",
      evaluation:
        "Achieved 96%+ validation accuracy distinguishing gunshots and animal distress calls in test audio clips, with live alert propagation to the Next.js ranger map console.",
      limitations:
        "Prototype requires a host laptop connected via USB serial rather than on-MCU LoRa/TinyML inference, and high ambient wind or firecracker noise outside training clips can elevate false positives.",
    },
    caseStudy: {
      overview:
        "Inspired by anti-poaching acoustic surveillance needs in Bandipur National Park, Project BAGH links custom high-baud Arduino sampling with a Python DSP classifier and a real-time Supabase-backed Next.js ranger console.",
      myRole:
        "Engineered the 1Mbps serial ingestion protocol, 26-feature librosa MFCC extractor, scikit-learn classification pipeline, and real-time Next.js dashboard integration.",
      tradeOff:
        "Offloaded MFCC computation and Logistic Regression inference from the 8-bit ATmega328P over 1Mbps USB serial to a companion host instead of quantizing a CNN onto constrained SRAM, enabling rapid iteration at the cost of edge autonomy.",
      limitationsList: [
        "Host-tethered USB serial pipeline limits remote forest deployment without moving to ESP32/STM32 I2S + LoRaWAN.",
        "Logistic Regression accuracy (96%+) reflects offline dataset splits rather than multi-week field recordings.",
      ],
      nextSteps: [
        "Port audio capture to an ESP32-S3 with hardware I2S microphone and quantized TFLite Micro inference.",
        "Collect precision/recall benchmarks across synthetic SNR sweep tests.",
      ],
    },
  },
  {
    slug: "heli-xr",
    title: "Heli-XR",
    subtitle: "Industrial AR/VR Digital-Twin Telemetry & Gemini Voice Agent",
    year: "2025",
    category: "Applied AI & ML",
    ownership: "Co-Builder · RVCE Experiential Learning (Team ALPHA-Q) · Resume PDF",
    outcome:
      "Integrated Flask spatial telemetry backend with WebXR digital-twin views and hands-free Google Gemini voice diagnostics.",
    stack: ["Python", "Flask", "Gemini API", "WebXR"],
    fullStack: ["Python", "Flask", "Google Gemini API", "WebXR", "JavaScript"],
    repoUrl: "https://github.com/overclocked-2124/HeliXR",
    featured: false,
    spec: {
      problem:
        "Shop-floor operators inspecting industrial equipment cannot hold manuals or type search queries while troubleshooting active faults.",
      architecture:
        "Built a Flask telemetry server driving a WebXR spatial digital twin, wired to Google Gemini natural-language understanding and voice synthesis for hands-free diagnostic prompts.",
      evaluation:
        "Delivered working live digital-twin telemetry + voice troubleshooting flow for RVCE Sem-2 Experiential Learning review.",
      limitations:
        "Academic Team ALPHA-Q prototype without automated integration test suites, production auth hardening, or latency benchmarks under poor factory Wi-Fi.",
    },
    caseStudy: {
      overview:
        "Developed with Team ALPHA-Q for RVCE's 2nd-semester Experiential Learning showcase and listed on my resume, Heli-XR bridges ESP32/simulated sensor telemetry with a WebXR browser view and conversational voice maintenance guidance.",
      myRole:
        "Built the Flask backend routes, WebXR telemetry state sync, and Gemini voice diagnostic prompt pipeline alongside teammates.",
      tradeOff:
        "Prioritized browser-accessible WebXR + Gemini API orchestration over native headset SDKs so demonstrations ran on standard mobile and desktop browsers without store sideloading.",
      limitationsList: [
        "Prototype lacks formal offline fallback if the external Gemini API is unreachable on factory floors.",
        "No automated unit or end-to-end test suite committed in the academic repository.",
      ],
      nextSteps: [
        "Add structured JSON schema validation on Gemini maintenance outputs to guard against hallucinated valve actions.",
      ],
    },
  },
  {
    slug: "rvce-events",
    title: "RVCE Events Platform",
    subtitle: "Self-Hosted Campus Event Portal (Kotlin Modular Monolith + Next.js 16)",
    year: "2026",
    category: "Distributed Systems",
    ownership: "Core Architect · Protocol Buffers, Kotlin Backend & Next.js BFF",
    outcome:
      "Unifies event discovery and organizer workflows behind typed Protocol Buffer contracts, Liquibase migrations, and an embedded Next.js 16 BFF.",
    stack: ["Kotlin", "Spring Boot", "Protobuf", "Next.js 16"],
    fullStack: [
      "Kotlin",
      "Spring Boot Modular Monolith",
      "Protocol Buffers",
      "Liquibase",
      "Next.js 16 App Router",
      "Docker",
    ],
    repoUrl: "https://github.com/overclocked-2124/RVCE-events",
    featured: false,
    spec: {
      problem:
        "Student clubs coordinate registrations across disconnected Google Forms and ad-hoc spreadsheets with no unified campus discovery feed.",
      architecture:
        "Structured as a Spring Boot Kotlin modular monolith backed by domain-scoped Liquibase migrations and shared api/proto contracts consumed by an embedded Next.js 16 App Router BFF inside Docker.",
      evaluation:
        "Documented full PRD, System Design, Features, and self-hosted Docker deployment specs with clean domain module boundaries; Playwright/JVM test harnesses are scaffolded and awaiting population.",
      limitations:
        "Self-hosted campus project currently in pre-launch iteration: tests/jvm, tests/playwright, and docs/adr directories remain empty stubs.",
    },
    caseStudy: {
      overview:
        "RVCE Events replaces ad-hoc event forms with a self-hosted organizer console and student discovery portal anchored on explicit Protocol Buffer contracts.",
      myRole:
        "Authored the repository layout, api/proto schema boundaries, Spring Boot modular monolith structure, and embedded Next.js BFF pattern.",
      tradeOff:
        "Chose a Kotlin modular monolith + embedded Next.js BFF over separate microservices to eliminate distributed deployment overhead on a single self-hosted Docker VPS while preserving clean module boundaries.",
      limitationsList: [
        "Backend JVM unit tests and Playwright E2E suites are scaffolded empty directories awaiting test implementation.",
      ],
      nextSteps: [
        "Populate Playwright happy/failure path specs and Liquibase rollback verification in CI.",
      ],
    },
  },
  {
    slug: "git-clone-with-dsa",
    title: "Git-DSA in C99",
    subtitle: "13-Command Version Control Engine Mapped to Explicit C99 Data Structures",
    year: "2025",
    category: "Low-Level & Security",
    ownership: "Sole Author · C99 Implementation & Valgrind Audit",
    outcome:
      "Implements 13 Git CLI commands in memory using Singly Linked Lists, djb2 Hash Tables, LIFO Stacks, and N-ary Trees with zero leaks under Valgrind.",
    stack: ["C99", "djb2 Hash Table", "N-ary Tree", "Valgrind"],
    fullStack: ["C99", "GNU Make", "GDB", "Valgrind", "POSIX ANSI CLI"],
    repoUrl: "https://github.com/overclocked-2124/Git-Clone-With-DSA",
    featured: false,
    spec: {
      problem:
        "Learning linear and tree data structures in isolation hides how production systems compose linked lists, hash tables, stacks, and trees together.",
      architecture:
        "Mapped every Git primitive onto an explicit C99 structure: singly linked list commit DAGs, djb2 chained hash table staging index, LIFO stack stash, and parent-child N-ary branch trees with ANSI commit graph rendering.",
      evaluation:
        "Implemented all 13 commands (init, add, commit, log, status, stash save/pop/list, branch create/list/checkout/delete, graph) with O(1) average staging lookup and clean Valgrind leak checks.",
      limitations:
        "In-memory simulation for DSA coursework: uses synthetic SHA-like commit IDs rather than compressed zlib object packs or cryptographic SHA-1/SHA-256 disk persistence.",
    },
    caseStudy: {
      overview:
        "Git-DSA mirrors Git workflows inside a strict C99 memory model so every command exercises manual allocation, pointer invariants, and collision handling.",
      myRole:
        "Designed and implemented all C99 modules, Makefile build, ANSI terminal visualizer, and Valgrind leak verification.",
      tradeOff:
        "Used open-chaining djb2 hash buckets instead of open addressing so dynamic staging additions/removals avoid tombstone rehashing complexity.",
      evalTable: {
        caption: "Subsystem-to-Data-Structure Mapping & Complexity Bounds",
        columns: ["Git Feature", "Data Structure", "Average Complexity"],
        rows: [
          ["Commits", "Singly Linked List", "O(1) head insert / O(n) log traversal"],
          ["Staging Area", "djb2 Hash Table (Chaining)", "O(1) insert, search, delete"],
          ["Stash", "LIFO Stack", "O(1) push, pop, peek"],
          ["Branches", "N-ary Parent-Child Tree", "O(1) branch create / O(n) tree traversal"],
        ],
      },
      limitationsList: [
        "Does not serialize packfiles or real SHA-1 blobs to .git/objects on disk.",
      ],
      nextSteps: [
        "Add binary disk serialization and three-way merge conflict resolution.",
      ],
    },
  },
  {
    slug: "sip-2025-suite",
    title: "RVCE SIP 2025 Platform Suite",
    subtitle: "Attendance, Volunteer & Announcement Portals for 1,200+ Freshmen",
    year: "2025",
    category: "Community & Full-Stack",
    ownership: "Lead Coordinator & Developer · 3 Production Portals",
    outcome:
      "Deployed and operated three Next.js apps serving 1,200+ incoming RVCE freshmen and 100+ volunteers across multi-week orientation sessions.",
    stack: ["TypeScript", "Next.js", "Tailwind CSS", "Vercel"],
    fullStack: ["TypeScript", "Next.js", "React", "Tailwind CSS", "Vercel"],
    repoUrl: "https://github.com/overclocked-2124/SIP-Attendance-2025",
    demoUrl: "https://sipattendence.vercel.app",
    featured: false,
    spec: {
      problem:
        "Coordinating daily induction attendance, announcements, and volunteer shifts for 1,200+ incoming students manually creates multi-hour check-in queues.",
      architecture:
        "Shipped three decoupled web apps (attendance capture, volunteer onboarding, live announcements) optimized for rapid mobile check-in during auditorium sessions.",
      evaluation:
        "Operated reliably in live production throughout RVCE Student Induction Programme 2025 with 1,200+ student attendees and 100+ student volunteers.",
      limitations:
        "Built under tight orientation event deadlines without automated load testing or post-event multi-year multi-tenancy.",
    },
    caseStudy: {
      overview:
        "During RVCE Student Induction Programme 2025, I led logistics and shipped three dedicated web portals handling volunteer signups, session attendance tracking, and student announcements.",
      myRole:
        "Coordinated overall induction logistics as Lead Coordinator and built/deployed the Next.js portals.",
      tradeOff:
        "Separated Attendance, Announcements, and Volunteer recruitment into three focused single-purpose apps instead of one coupled portal so each could ship and hotfix independently during live auditorium runs.",
      limitationsList: [
        "Single-semester schema tuned specifically to the 2025 induction schedule.",
      ],
      nextSteps: [
        "Consolidate annual induction workflows into the shared RVCE Events platform.",
      ],
    },
  },
  {
    slug: "hackemon-security-suite",
    title: "Hackemon CTF & SQLi Sandbox",
    subtitle: "Flagship Campus CTF Challenge Infrastructure & Exploitation Labs",
    year: "2025–2026",
    category: "Low-Level & Security",
    ownership: "Lead Organizer & Challenge Author · Coding Club RVCE",
    outcome:
      "Authored custom reverse-engineering, ptrace, and contained SQL injection challenges plus live portal for RVCE's flagship cybersecurity CTF.",
    stack: ["Python", "CTFd", "React", "Docker"],
    fullStack: ["Python", "CTFd", "JavaScript", "React", "Docker", "Vercel"],
    repoUrl: "https://github.com/overclocked-2124/SQL-Injection-Hackemon",
    demoUrl: "https://hackemon-eta.vercel.app",
    featured: false,
    spec: {
      problem:
        "Campus CTF participants often encounter recycled online flags rather than locally contained binaries and isolated SQL injection environments.",
      architecture:
        "Combined CTFd competition orchestration with isolated SQLi web sandboxes and custom ELF/ptrace reverse-engineering challenges backed by a dedicated participant portal.",
      evaluation:
        "Operated cleanly across prelims and finale rounds at RVCE without unintended sandbox escapes or flag leaks.",
      limitations:
        "Challenge instances were provisioned for event windows rather than long-running public multi-tenant scoreboard hosting.",
    },
    caseStudy: {
      overview:
        "Directed RVCE's Hackemon CTF competition and authored bespoke challenge tracks spanning SQL injection containment sandboxes, binary reverse engineering, and Linux ptrace puzzles.",
      myRole:
        "Lead Organizer responsible for challenge authoring (SQLi, rev/ptrace), CTFd deployment, and event portal frontend.",
      tradeOff:
        "Containerized vulnerable SQLi targets individually instead of sharing database schemas between teams so destructive solver queries stayed strictly isolated.",
      limitationsList: [
        "Event-scoped infrastructure requires manual reset/teardown between cohorts.",
      ],
      nextSteps: [
        "Publish challenge writeups and Dockerfiles for year-round club practice.",
      ],
    },
  },
];

export const homepageProjectLeads: Readonly<Record<string, string>> = {
  chipcheck:
    "How quickly can a test bench find a hidden fault? In 30–50 simulated episodes on precursor fault islands, adaptive search reached 83%–99% discovery versus 25%–39% for random sampling.",
  velocell:
    "A chat server that saves each message before broadcasting it. When a connection drops, clients can retry without writing the same message twice.",
  "overwatch-userspace-edr":
    "A Linux monitor that traces one process at a time. It flags suspicious file access and network connections without installing a kernel module.",
  "rvce-coding-bootkit":
    "I co-maintain an open-source CS handbook and co-led Clone Quest, where about 180 first-year students spent three weeks modernizing legacy software.",
  "project-bagh":
    "An acoustic alert system for forest rangers. It distinguished gunshots from animal distress calls with at least 96% accuracy on offline test clips.",
  "heli-xr":
    "Team prototype pairing browser-based machinery views with hands-free voice diagnostics so operators can troubleshoot faults without manuals.",
  "rvce-events":
    "Pre-launch, self-hosted campus portal bringing club event discovery and organizer workflows out of scattered forms and spreadsheets.",
  "git-clone-with-dsa":
    "In-memory C99 simulation of 13 Git commands showing how core data structures compose, verified with zero leaks under Valgrind.",
  "sip-2025-suite":
    "Three web apps that ran attendance, announcements, and volunteer shifts for 1,200+ incoming freshmen and 100+ volunteers during orientation.",
  "hackemon-security-suite":
    "Original binary puzzles, isolated SQL injection labs, and a contest portal avoiding recycled flags across campus prelims and finals.",
};

export const experienceList: ExperienceEntry[] = [
  {
    company: "Auxia",
    role: "Software Engineering Intern (Backend / Full-Stack)",
    timeline: "Jun 2026 – Sep 2026",
    location: "Bengaluru, IN",
    summary:
      "Agentic AI customer-journey orchestration platform — access control, shared-contract integrations, and CI quality gates.",
    bullets: [
      "Designed a unified object-level access-control system and phased its rollout on a live production database with backward compatibility.",
      "Built provider-agnostic marketing/CRM integrations end-to-end across backend services and frontend UI on a shared contract.",
      "Stabilized integration and smoke tests, advancing them toward a blocking merge gate; built an AI-assisted PR review lane.",
      "Authored subsystem design and handoff documentation to support clean ownership transfer; delivered many merged PRs with AI-agent-assisted workflows.",
    ],
    stack: ["Go", "Kotlin", "TypeScript", "Next.js", "gRPC", "PostgreSQL"],
  },
  {
    company: "Auxia",
    role: "Software Engineering Intern",
    timeline: "Feb 2026 – Mar 2026",
    location: "Bengaluru, IN",
    summary:
      "BigQuery self-serve ingestion across upstream Agent and downstream Datawarehouse services.",
    bullets: [
      "Developed features for the BigQuery self-serve ingestion project across Agent and Datawarehouse services.",
      "Engineered Classification RPCs and nested-column handling, and implemented UI enhancements.",
      "Resolved CI/CD pipeline issues to unblock development and improve deployment efficiency.",
    ],
    stack: ["GCP", "BigQuery", "Go", "Python", "Protobuf", "Docker"],
  },
  {
    company: "FindInbox Pvt Ltd",
    role: "Full Stack Developer Intern",
    timeline: "Aug 2025 – Oct 2025",
    location: "Remote / Bengaluru",
    summary:
      "Multi-tenant EdTech platform translating traditional academic grades into structured skill analytics.",
    bullets: [
      "Engineered an AI-driven, multi-tenant EdTech platform translating traditional grades into actionable, skill-based analytics.",
      "Architected a scalable Supabase backend and built a multi-role React/TypeScript frontend for students, faculty, and admins.",
    ],
    stack: ["React", "TypeScript", "Supabase", "PostgreSQL", "Node.js"],
  },
  {
    company: "Coding Club RVCE",
    role: "Vice President & Core Team",
    timeline: "2026 – 2027",
    location: "RVCE, Bengaluru",
    summary:
      "Leading engineering workshops, campus-scale software competitions, and open-source CS initiatives.",
    bullets: [
      "Co-led Clone Quest 2025 (~180 first-year students, ~50 teams over 3 weeks) and helped build the custom repo-lock and 100-point rubric evaluation workflow.",
      "Co-maintaining codingclubrvce/RVCE-Coding-Bootkit (87 GitHub stars, 18 forks) and contributing to RVCE-events and codingclubrvce.com.",
      "Coordinated AI Builders Day Workshop 2025, directed Hackemon CTF & CloneFest, led Student Induction Programme 2025 (1,200+ freshmen), and mentored ~40–50 juniors at AMA (Oct 2026).",
    ],
    stack: ["TypeScript", "Next.js", "CTFd", "GitHub Workflows"],
  },
];

export const educationList: EducationEntry[] = [
  {
    institution: "R.V. College of Engineering (RVCE)",
    degree: "B.E. in Information Science and Engineering",
    timeline: "2024 – 2028 (Expected)",
    grade: "9.69 CGPA (up to 4th Sem)",
    details:
      "Core coursework in Operating Systems, Computer Architecture, Data Structures in C, Distributed Systems, and Security (USN: 1RV24IS130).",
    highlights: [
      "9.69 CGPA through 4th Semester",
      "Vice President, Coding Club RVCE (2026–27)",
      "Lead Organizer: Student Induction 2025, Hackemon CTF, and CloneFest",
    ],
  },
  {
    institution: "IIT Madras",
    degree: "BS in Data Science & Programming (Concurrent)",
    timeline: "2024 – Present",
    grade: "9.15 GPA",
    details:
      "Pursued concurrently alongside full-time B.E. at RVCE, covering Statistical Inference, Python/Java DSA, and Machine Learning pipelines.",
    highlights: [
      "9.15 GPA across Foundational and Diploma-track Data Science modules",
      "Applied correlation modeling and tabular/audio feature pipelines",
    ],
  },
  {
    institution: "Chethana PU College",
    degree: "Pre-University Education (2nd PUC — PCMC)",
    timeline: "Completed 2024",
    grade: "97.00%",
    details: "Physics, Chemistry, Mathematics, and Computer Science.",
    highlights: [
      "97.00% overall aggregate",
      "100/100 in Mathematics and Computer Science",
    ],
  },
];

export const featuredTalk: FeaturedTalk = {
  title: "Fireside Chat on AI and Its Impact on Programming Careers",
  role: "Co-Moderator",
  speakers:
    "Turing Award Laureate Prof. Jeffrey D. Ullman & RVCE Principal Dr.\u00A0K.\u00A0N.\u00A0Subramanya",
  venue: "RV College of Engineering, Bengaluru",
  summary:
    "Co-moderated a live discussion with Turing Award Laureate Jeffrey D. Ullman covering compiler foundations, foundational CS rigor vs. code generation, and long-term engineering craft.",
  pressUrl:
    "https://www.edexlive.com/news/turing-award-laureate-jeffrey-d-ullman-discusses-ais-impact-on-programming-careers",
  videoUrl: "https://www.youtube.com/watch?v=5532az_o4dM",
};

export const skillsMatrix: SkillGroup[] = [
  {
    group: "Languages",
    items: ["C / C++", "Kotlin", "Go", "Python", "TypeScript", "Java", "SQL", "Bash"],
  },
  {
    group: "Backend & Distributed Systems",
    items: [
      "gRPC (HTTP/2)",
      "Protocol Buffers",
      "Spring Boot",
      "Kotlin Coroutines",
      "Next.js App Router",
      "FastAPI / Flask",
      "Node.js / Express",
      "Supabase",
    ],
  },
  {
    group: "Data, ML & Cloud",
    items: [
      "PostgreSQL",
      "Google BigQuery",
      "Google Cloud (GCP)",
      "Optuna TPE / GP-BO",
      "scikit-learn / librosa",
      "Docker & Kubernetes",
      "Terraform",
      "GitHub Actions",
    ],
  },
  {
    group: "Systems & Security",
    items: [
      "Linux ptrace",
      "x86_64 System V ABI",
      "POSIX Process Internals",
      "GDB & Valgrind",
      "Wireshark & Burp Suite",
      "CTFd & Metasploit",
    ],
  },
];

export const offClockSpecs: OffClockSpec[] = [
  {
    label: "Handle Origin",
    value: "overclocked-2124",
    detail:
      "Long-time follower of silicon architectures, clock-speed tuning, and PC hardware across AMD, Nvidia, Intel, and Apple.",
  },
  {
    label: "Martial Arts",
    value: "Shotokan Karate Black Belt",
    detail:
      "Practicing since 2015; Black Belt diploma holder and medalist at the International MSAC Tournament in Ukraine.",
  },
  {
    label: "Astrophysics & Radar",
    value: "Signal & Acoustic Physics",
    detail:
      "Built hobby sonar/radar interception (Sudarshan-Chakra) and 20kHz acoustic wildlife classification (Project BAGH).",
  },
  {
    label: "Creative Tooling",
    value: "Maya, After Effects & Premiere",
    detail:
      "3D modeling and motion compositing background prior to focusing on systems and distributed software.",
  },
];

export const writingNotes: WritingNote[] = [
  {
    slug: "adaptive-search-vs-cliff-faults",
    title:
      "Evaluating Adaptive Hardware Search: Why TPE Beat Random on Gradient Islands and Lost on Cliff Faults",
    excerpt:
      "Empirical findings from 1,220-point ChipCheck fault simulations comparing Optuna TPE and GP-BO against Random sampling—including a negative result on cliff resets.",
    category: "Evaluation",
    stage: "Evergreen",
    date: "Nov 08, 2026",
    readTime: "6 min read",
    tags: ["Optuna", "GP-BO", "Evaluation", "HIL Testing", "Python"],
    content: `
### Why Accuracy Alone Misleads Hardware Planners

Physical fuzzing of embedded hardware under voltage and peripheral combinations cannot exhaustively test every grid point. Adaptive search algorithms such as Multivariate TPE and Gaussian Process Bayesian Optimization (GP-BO) promise higher fault discovery within strict 30-to-50-episode budgets.

To test whether adaptive search actually outperforms a dumb random baseline, we ran reproducible campaigns in **ChipCheck** across four synthetic 1,220-point failure landscapes:

- **B1a / B1b / B1w (Gradient Islands):** Voltage failure windows surrounded by latency precursors in telemetry.
- **B2 (Cliff Fault):** Instant brownout reset at 3.15–3.18V with **zero advance precursor**.

### Baseline vs. Adaptive Results (500 Campaigns Random/TPE, 120 GP-BO)

On **B1w**, TPE reached **83% discovery at 30 episodes** and **99% at 50 episodes** compared to **25% / 39%** for Random (log-rank p < 0.0001). When an electrical or timing precursor precedes failure, tree-structured density estimators lock onto the failing island rapidly.

### Failure Mode: The Zero-Precursor Cliff (B2)

On **B2**, TPE dropped to **14% discovery at 30 episodes** compared to **17% for Random** (log-rank p = 0.004). Without a measurable gradient, the surrogate model treats clean runs near the cliff as safe neighborhoods and repeatedly samples healthy corners, starving unexplored hazard coordinates.

### Takeaway for AI Evaluation Suites

Evaluation suites that cherry-pick only gradient-friendly benchmarks overstate adaptive algorithms. Keeping a **random baseline** and explicitly measuring negative-transfer cases turns planner selection from marketing into engineering verification.
`,
  },
  {
    slug: "userspace-edr-ptrace-internals",
    title:
      "Userspace EDR: Intercepting Syscalls and Inspecting ABI Registers with Linux ptrace",
    excerpt:
      "How Overwatch intercepts syscalls, decodes x86_64 System V ABI registers, and crosses virtual memory barriers via PTRACE_PEEKDATA without kernel modules.",
    category: "Security",
    stage: "Evergreen",
    date: "Oct 18, 2026",
    readTime: "8 min read",
    tags: ["Linux", "C", "ptrace", "x86_64 ABI", "Security"],
    content: `
### The Motivation for Userspace Telemetry

Traditional Endpoint Detection and Response (EDR) agents depend on loadable kernel modules (LKMs) or eBPF programs. While kernel execution offers full visibility, a single pointer fault panics the host OS, and restricted environments often prohibit kernel module loading.

While building **Overwatch**, the core question was narrow: *can a userspace supervisor intercept suspicious file access, payload execution in /dev/shm, and reverse-shell sockets using stock Linux POSIX primitives?*

### The Mechanics of Linux \`ptrace\`

The \`ptrace\` system call lets a tracer pause a tracee at every syscall entry and exit boundary (the "double-stop"):

\`\`\`c
#include <sys/ptrace.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <sys/user.h>
#include <syscall.h>

void monitor_process(pid_t target_pid) {
    int status;
    ptrace(PTRACE_ATTACH, target_pid, NULL, NULL);
    waitpid(target_pid, &status, 0);
    ptrace(PTRACE_SETOPTIONS, target_pid, 0, PTRACE_O_TRACESYSGOOD);

    while (1) {
        ptrace(PTRACE_SYSCALL, target_pid, NULL, NULL);
        waitpid(target_pid, &status, 0);
        if (WIFEXITED(status)) break;

        struct user_regs_struct regs;
        ptrace(PTRACE_GETREGS, target_pid, NULL, &regs);
    }
}
\`\`\`

### Decoding System V AMD64 ABI Registers

On x86_64 Linux, syscall arguments pass directly through CPU registers:
- **Syscall Number**: \`orig_rax\`
- **Arguments 1–3**: \`rdi\`, \`rsi\`, \`rdx\`
- **Arguments 4–6**: \`r10\`, \`r8\`, \`r9\`
- **Return Value**: \`rax\`

### Crossing the Virtual Memory Barrier & Known Trade-Offs

Register pointers like \`char *pathname\` in \`rdi\` belong to the child's virtual address space; dereferencing them in the tracer crashes immediately. Overwatch reconstructs strings word-by-word via \`PTRACE_PEEKDATA\`. The honest cost is double context-switch overhead per syscall and single-PID scope unless extended with \`PTRACE_O_TRACEFORK\`.
`,
  },
  {
    slug: "bigquery-self-serve-ingestion",
    title:
      "Architecting Self-Serve BigQuery Ingestion: RPCs, Schemas, and Nested Columns",
    excerpt:
      "Contract-first design lessons from building recursive RECORD field classification RPCs across Agent and Datawarehouse services.",
    category: "Architecture",
    stage: "Evergreen",
    date: "Sep 04, 2026",
    readTime: "7 min read",
    tags: ["BigQuery", "Go", "GCP", "Protobuf", "RPC"],
    content: `
### The Enterprise Data Ingestion Bottleneck

Customer decisioning platforms ingest varied event schemas across dozens of client BigQuery tables. Whenever nested columns require manual schema mapping in backend code, tenant onboarding stalls behind engineering tickets.

During my February–March 2026 internship at **Auxia**, I worked on the **BigQuery Self-Serve Ingestion** workflow connecting Agent services and Datawarehouse ingestion workers.

### Defining the Classification RPC Contract

Using explicit Protocol Buffer definitions lets console UI validation and warehouse ingestion workers share one recursive \`RECORD\` schema contract:

\`\`\`protobuf
syntax = "proto3";
package auxia.ingestion.v1;

message IngestionFieldClassification {
  string source_field_name = 1;
  string target_column_name = 2;
  FieldDataType detected_type = 3;
  bool is_nested_struct = 4;
  repeated IngestionFieldClassification nested_fields = 5;
}
\`\`\`

### Backward Compatibility & Merge Gates

BigQuery \`RECORD\` columns and repeated fields must validate cleanly across nested paths without breaking active queries. Pairing recursive field validators with stabilized smoke tests and clear CI gates turned fragile multi-service changes into routine merges.
`,
  },
  {
    slug: "cloud-first-grpc-chat-velocell",
    title: "Write-First, Broadcast-Second: Designing Stateful gRPC Streams in VeloCell",
    excerpt:
      "Why dumb Pub/Sub pipes lose messages under transient disconnects, and how VeloCell pairs @Transactional PostgreSQL writes with bounded Coroutine channels.",
    category: "Systems",
    stage: "Evergreen",
    date: "May 22, 2026",
    readTime: "6 min read",
    tags: ["Kotlin", "gRPC", "PostgreSQL", "Coroutines", "HTTP/2"],
    content: `
### Why Raw Pub/Sub Fails Team Messaging

Treating team chat like raw MQTT or fire-and-forget Redis Pub/Sub creates two silent bugs: any client that drops off Wi-Fi for 50ms loses in-flight messages permanently, and new devices have no durable ordered ledger to replay from.

**VeloCell** adopts Slack's Cloud-First topology on **Kotlin, Spring Boot 4, gRPC over HTTP/2, and PostgreSQL**.

### 1. Write-First, Broadcast-Second

When \`ConnectStream\` receives a \`ClientEvent\`, \`MessageProcessor\` commits the message inside a \`@Transactional\` PostgreSQL block *before* fanning out through \`VeloCellRegistry\`. If the JVM crashes a microsecond later, zero "ghost messages" were shown without persistence.

### 2. Separating History from Live Streams

History dumps should never block real-time frames on the same socket:
- **Unary \`GetRoomHistory\`**: Loads the latest 50 messages cleanly on room entry.
- **Bidi \`ConnectStream\`**: Streams only post-join live messages over bounded \`Channel<ServerEvent>\` buffers.

### 3. Client-Generated UUID Idempotency

Clients assign \`UUID.randomUUID()\` before sending. Retries on flaky links hit the PostgreSQL primary-key constraint inside \`MessageProcessor\` and return cleanly without duplicate broadcasts.
`,
  },
  {
    slug: "edge-acoustic-ml-project-bagh",
    title: "20kHz Edge Acoustic Telemetry: Detecting Poaching with MFCCs and Arduino",
    excerpt:
      "Streaming 20kHz audio over 1Mbps USB serial from Arduino Uno + MAX4466 to extract 26 MFCC features for real-time wildlife protection.",
    category: "Systems",
    stage: "Budding",
    date: "Jan 14, 2026",
    readTime: "5 min read",
    tags: ["Arduino", "Audio DSP", "MFCC", "Python", "Supabase"],
    content: `
### Throughput Math on 8-Bit Microcontrollers

Standard 9600-baud UART tops out under ~960 bytes/sec—far too slow for 20kHz acoustic transients. For **Project BAGH**, inspired by Bandipur National Park anti-poaching monitoring, we configured the Arduino Uno + MAX4466 electret mic at **1,000,000 baud (1 Mbps)** to capture 4-second 20kHz sample windows.

### 26-Feature MFCC Pipeline

A companion Python service ingests each 4-second buffer via \`librosa\`, computes **26 Mel-Frequency Cepstral Coefficients** (13 means + 13 standard deviations), classifies gunshots vs. distress calls using Logistic Regression (96%+ offline validation accuracy), and uploads WAV clips to Supabase Storage for ranger map inspection.

### Hardware Constraint Trade-Off

Keeping classification on a serial-tethered host enabled rapid Python DSP iteration, while leaving true untethered battery operation (ESP32 I2S + quantized TinyML + LoRaWAN) as the clear next hardware step.
`,
  },
];
