# Sumukha Upadhyaya — Comprehensive Personal & Technical Dossier

> **Purpose of this file:** A complete, verified inventory of your professional background, academic record, engineering projects, campus leadership, online footprint, and personal interests—synthesized from your attached Resume PDF, existing portfolio data, GitHub (`overclocked-2124`), LeetCode, RVCE Coding Club records, and earlier web profiles.
>
> Use this as the single source of truth before we build the **Teenage Engineering / Industrial Hardware Schematic** portfolio.

---

## 1. Identity & Contact Information

| Field | Value | Source / Notes |
| :--- | :--- | :--- |
| **Full Name** | Sumukha Upadhyaya | Resume / GitHub |
| **Primary Handle** | `overclocked-2124` / `Overclocked2124` | GitHub, TryHackMe, Kaggle |
| **Location** | Bengaluru, Karnataka, India | Resume / RVCE |
| **Phone** | `+91 98440 29396` | Resume PDF |
| **Email** | `sumukhaupadhyaya@gmail.com` | Resume PDF |
| **GitHub** | [github.com/overclocked-2124](https://github.com/overclocked-2124) | 50 public repos, 144 followers |
| **LinkedIn (Primary)** | [linkedin.com/in/sumukhaupadhyaya](https://www.linkedin.com/in/sumukhaupadhyaya/) | Provided in prompt & Resume PDF hyperlink |
| **LinkedIn (Older Slug)** | `linkedin.com/in/sumukha-upadhyaya-47a1b232a/` | Found in older Linktree repo *(Note: `portfolio-data.ts` currently has `/in/sumukha-upadhyaya/`—we should update it to `/in/sumukhaupadhyaya/`)* |
| **LeetCode** | [leetcode.com/u/sumukha-upadhyaya-chintu](https://leetcode.com/u/sumukha-upadhyaya-chintu/) | Embedded hyperlink in Resume PDF (**279 solved**: 87 Easy, 178 Medium, 14 Hard; Display name: `Overclocked`). *(Note: `portfolio-data.ts` had `/u/overclocked-2124/`—we should update it to the real URL)* |
| **Kaggle** | `kaggle.com/overclocked2124` | Public search footprint |
| **TryHackMe / Coding Club** | `@Overclocked2124` | Coding Club RVCE Leaderboard |

---

## 2. Education

### **R.V. College of Engineering (RVCE), Bengaluru**
- **Degree:** Bachelor of Engineering (B.E.) in Information Science & Engineering (ISE)
- **USN:** `1RV24IS130`
- **Timeline:** 2024 – Present
- **Grade:** **9.69 CGPA** (up to 4th Semester)
- **Key Highlights:**
  - Top-percentile academic standing in ISE.
  - Core Team / Vice President (2026–27) at **Coding Club RVCE**.
  - Lead Organizer for **Student Induction Programme (SIP) 2025**, **Hackemon CTF**, and **CloneFest**.

### **Indian Institute of Technology Madras (IIT Madras)**
- **Degree:** Bachelor of Science (BS) in Data Science and Programming *(Concurrent Degree)*
- **Timeline:** 2024 – Present (Concurrent)
- **Grade:** **9.15 GPA**
- **Key Highlights:**
  - Pursuing concurrently alongside full-time B.E. at RVCE.
  - Coursework & repositories in Python DSA, Java Programming Concepts, Statistical Inference (Statistics-1), and data analysis case studies (e.g., Spotify 2024 correlation study).

### **Chethana PU College**
- **Qualification:** Pre-University Education (2nd PUC — PCMC: Physics, Chemistry, Mathematics, Computer Science)
- **Timeline:** Completed 2024 (2022 – 2024)
- **Grade:** **97.00%**

---

## 3. Professional Work Experience

### **1. Auxia** — *Software Engineering Intern (Backend / Full-Stack)*
- **Timeline:** June 2026 – September 2026
- **Key Contributions (from Resume):**
  - Designed a unified **object-level access-control system** and phased its rollout on a live production database with strict backward compatibility.
  - Built **provider-agnostic marketing/CRM integrations** end-to-end across backend services and frontend UI on a shared schema contract.
  - Stabilized integration and smoke tests, advancing them toward a **blocking merge gate**; built an **AI-assisted PR review lane**.
  - Authored subsystem design and handoff documentation to support clean ownership transfer; delivered numerous merged PRs utilizing AI-agent-assisted workflows.
- **Tech Stack:** Kotlin / Go, TypeScript, PostgreSQL, Next.js, gRPC, Protobuf, Docker, CI/CD.

### **2. Auxia** — *Software Engineering Intern*
- **Timeline:** February 2026 – March 2026
- **Key Contributions (from Resume):**
  - Developed features for the **BigQuery self-serve ingestion** project across Agent and Datawarehouse services.
  - Engineered **Classification RPCs** and nested-column handling, and implemented UI enhancements.
  - Resolved CI/CD pipeline bottlenecks to unblock development and improve deployment efficiency.
- **Tech Stack:** Google Cloud Platform (GCP), BigQuery, Go, Python, gRPC/Protobuf RPCs, Docker.

### **3. FindInbox Pvt Ltd** — *Full Stack Developer Intern*
- **Timeline:** August 2025 – October 2025
- **Key Contributions (from Resume):**
  - Engineered an **AI-driven, multi-tenant EdTech platform** translating traditional letter grades into actionable, skill-based analytics.
  - Architected a scalable **Supabase backend** (PostgreSQL + Row-Level Security) and built a multi-role **React/TypeScript frontend** for students, faculty, and admins.
- **Tech Stack:** React.js, TypeScript, Supabase, PostgreSQL, Node.js, Tailwind CSS.

---

## 4. Technical Projects Inventory (Resume + GitHub Verified)

> **Important Discrepancy Discovered:** Your current `src/data/portfolio-data.ts` has a few projects (`pennant`, `chipcheck`, and a Rust/WASM description for `VeloCell`) that differ from what is actually on your GitHub (`overclocked-2124`). Below is the verified breakdown so you can choose which exact descriptions to keep.

### **A. Flagship Projects on Your Resume**

1. **Overwatch — Linux Userspace EDR** ([overclocked-2124/Overwatch-OS-EDR](https://github.com/overclocked-2124/Overwatch-OS-EDR))
   - **Stack:** C, Linux `ptrace`, x86_64 System V ABI, POSIX, Makefile
   - **What it actually does (verified from repo & resume):**
     - Userspace syscall tracer and security monitor (`watchtower.h`, `tracer.c`, `decoder.c`, `memory.c`, `enforcer.c`) that intercepts and analyzes process behavior without kernel modules.
     - Uses `PTRACE_GETREGS` for x86_64 register decoding (`RAX`, `RDI`, `RSI`, `RDX`, `R10`, `R8`, `R9`, `RIP`) and handles the syscall entry/exit "double-stop" lifecycle.
     - Crosses the virtual memory barrier via `PTRACE_PEEKDATA` and `/proc/[pid]/mem` to reconstruct strings, file paths, `sockaddr` structs, and `argv` arrays.
     - Enforces heuristic rules (`shadow_access`, `ssh_key_access`, `tmp_execution`, `devshm_execution`, `netcat_execution`, `proc_mem_access`, malicious reverse-shell ports `4444`/`5555`/`31337`).

2. **Heli-XR** ([overclocked-2124/HeliXR](https://github.com/overclocked-2124/HeliXR))
   - **Stack:** Python, Flask, Google Gemini API, AR/VR (WebXR), JavaScript, HTML/CSS
   - **What it does (verified from resume & repo):**
     - Built as an RVCE Experiential Learning (EL Sem-2, Team ALPHA-Q) project.
     - Flask digital-twin platform with AR/VR visualization and an integrated **Gemini voice agent** for real-time industrial machinery monitoring and efficiency tracking.
     - Uses Gemini for natural-language understanding and voice synthesis to deliver hands-free maintenance instructions.

### **B. Major Systems, Full-Stack & Hardware/IoT Projects on GitHub**

3. **VeloCell** ([overclocked-2124/VeloCell](https://github.com/overclocked-2124/VeloCell))
   - **Actual Repo Stack:** **Kotlin, Spring Boot 4, gRPC (HTTP/2), Protobuf, Coroutines (`channelFlow`), PostgreSQL, H2** *(Note: `portfolio-data.ts` currently describes VeloCell as a Rust/WebAssembly cellular automaton, whereas your actual GitHub repo `VeloCell` is a Slack-style Cloud-First real-time chat backend in Kotlin + gRPC!)*
   - **What the real repo does:**
     - Stateful server architecture over gRPC bidirectional streams (`ConnectStream`) + unary history RPCs (`GetRoomHistory`).
     - **Write-First, Broadcast-Second durability:** Persists messages inside a `@Transactional` PostgreSQL boundary before fan-out via an in-memory `ConcurrentHashMap<Long, Channel<ServerEvent>>` session registry with bounded backpressure eviction.
     - **Client-side UUID idempotency** to prevent duplicate message broadcasts on flaky network retries.

4. **RVCE-events** ([overclocked-2124/RVCE-events](https://github.com/overclocked-2124/RVCE-events))
   - **Stack:** Kotlin, Spring Boot Modular Monolith, Protocol Buffers, Liquibase, Next.js 16 (App Router) with embedded BFF, Docker, Playwright.
   - **What it does:** Self-hosted campus event discovery, attendee portal, and organizer management platform built for RVCE / Coding Club RVCE.

5. **Project BAGH — Wildlife Anti-Poaching System** ([overclocked-2124/Project-BAGH-Poaching-Detection](https://github.com/overclocked-2124/Project-BAGH-Poaching-Detection))
   - **Actual Repo Stack:** Arduino Uno + MAX4466 Mic Amplifier (Serial @ 1Mbps, 20kHz sampling), Python (`librosa` 26 MFCC features, `scikit-learn` Logistic Regression with 96%+ accuracy), Supabase Realtime & Storage, Next.js Dashboard + Gemini AI Assistant.
   - **What it does:** End-to-end acoustic monitoring system inspired by Bandipur National Park that detects gunshots and animal distress calls on the edge, uploads `.wav` evidence to Supabase, and alerts rangers on a live Next.js map dashboard.

6. **Git-Clone-With-DSA** ([overclocked-2124/Git-Clone-With-DSA](https://github.com/overclocked-2124/Git-Clone-With-DSA))
   - **Stack:** C (C99), GNU Make, GDB, Valgrind
   - **What it does:** Complete in-memory implementation of 13 Git CLI commands (`init`, `add`, `commit`, `log`, `status`, `stash save/pop/list`, `branch create/list/checkout/delete`, `graph`) mapping each Git subsystem to explicit data structures: Singly Linked Lists (commits), `djb2` Hash Tables with chaining (staging area), LIFO Stacks (stash), and N-ary Trees (branches) with ANSI color commit graph rendering.

7. **Sudarshan-Chakra** ([overclocked-2124/Sudarshan-Chakra](https://github.com/overclocked-2124/Sudarshan-Chakra))
   - **Stack:** Arduino, C++, JavaScript, Ultrasonic Sensors, Servo Control, Laser Interception
   - **What it does:** Hardware missile defense radar/interception simulation inspired by India's S-400 system—ultrasonic sensor detects targets, servo tracks movement, and laser simulates interception.

8. **Hackemon Ecosystem (`Hackemon-CTFd`, `Hackemon-Finale`, `Hackemon-Prelims`, `SQL-Injection-Hackemon`, `Hackamon-Website`)**
   - **Stack:** Python, CTFd, JavaScript, React, Vercel (`hackemon-eta.vercel.app`)
   - **What it does:** Custom CTF competition infrastructure, prelims/finale challenge repositories, and interactive SQL injection / web exploitation labs built for RVCE's flagship cybersecurity competition.

9. **Student Induction Programme (SIP) Suite (`SIP-Attendance-2025`, `SIP-Announcement-2025`, `SIP_Volunteer_Website`)**
   - **Stack:** TypeScript, Next.js, Vercel (`sipattendence.vercel.app`, `sip-announcement-2025.vercel.app`, `sip-volunteer.vercel.app`)
   - **What it does:** Production web apps used across RVCE to manage volunteer recruitment, announcements, and attendance for 1,200+ incoming first-year students.

10. **Other Notable Projects & Repos on GitHub:**
    - **RVCE-Coding-Bootkit (`codingclubrvce/RVCE-Coding-Bootkit`):** Co-maintained centralized open-source knowledge base for first-year CS students.
    - **SanjeevanAI:** AI-driven rural healthcare platform with voice/chatbot symptom triage and doctor review portal.
    - **ResearchRanker:** Smart tool for evaluating research paper originality and efficiency.
    - **PhaseShift & autonomous-orbit-governance:** Experimental repos on GitHub.
    - **RateForge / Pennant / ChipCheck:** Referenced in your `sumukha-portfolio` architecture README and `portfolio-data.ts`.

---

## 5. Technical Skills Matrix

| Domain | Technologies (Verified from Resume & Repos) |
| :--- | :--- |
| **Languages** | C, C++, Go, Kotlin, Java, Python, TypeScript, JavaScript, SQL, Bash / Linux Shell, HTML5/CSS3 |
| **Backend & Distributed Systems** | gRPC, Protocol Buffers (Protobuf), Spring Boot (Kotlin/Java), Node.js, Express, Flask, FastAPI, Supabase, REST APIs, Coroutines |
| **Systems & Security** | Linux `ptrace`, x86_64 System V ABI, POSIX Internals, GDB, Valgrind, Wireshark, Burp Suite, Metasploit, CTFd, Row-Level Security (RLS) |
| **Frontend & Design** | Next.js (App Router), React 19, Tailwind CSS, shadcn/ui, Google Material 3, WebXR |
| **Databases & Data** | PostgreSQL, Google BigQuery, Supabase, Firebase Firestore, MongoDB, MySQL, H2, Liquibase |
| **Cloud, DevOps & Hardware** | Google Cloud Platform (GCP), Kubernetes, Docker, Terraform, DigitalOcean, Vercel, Git/GitHub Actions, Arduino / Embedded Serial IoT |

---

## 6. Organizational & Leadership Roles

1. **Vice President / Core Team Member — Coding Club RVCE** *(2026–2027)*
   - Co-leading RVCE's premier student developer community; coordinating technical workshops (such as the *AI Builders Day Workshop* with Salesforce, OSCode & ID8DEVHUB), hackathons, and open-source initiatives (`RVCE-events`, `RVCE-Coding-Bootkit`).
2. **Student Induction Programme (SIP) 2025 — Lead Coordinator**
   - Led the central orientation, volunteer portal, and attendance operations for 1,200+ incoming freshmen at RVCE.
3. **Hackemon CTF — Lead Organizer**
   - Directed RVCE's cybersecurity Capture-The-Flag competition; built custom challenges, SQLi labs, and CTFd infrastructure.
4. **CloneFest — Lead Organizer**
   - Led RVCE's frontend UI/UX engineering and web-cloning hackathon.
5. **Blockquest — Co-Lead**
   - Co-led blockchain, Web3, and decentralized systems workshops/events.
6. **Horcruz Hunt CTF — Advisor**
   - Technical advisor for CTF challenge design and infrastructure.

---

## 7. Personal Side, Hobbies & "Human" Details (Why the Teenage Engineering + PC Theme Fits You)

From your earlier Google Sites portfolio, older personal website, and our conversation, here are the personal details that make you **uniquely you** (beyond corporate buzzwords):

1. **PC Hardware & Silicon Enthusiast (`overclocked-2124`):**
   - You actively follow computer hardware launches, silicon architectures, and chips across **AMD, Nvidia, Intel, Apple, and Samsung**.
   - Your handle `overclocked-2124` comes directly from this love for hardware performance and pushing clock speeds.
2. **Shotokan Karate Black Belt & International Gold Medalist:**
   - Practicing **Shotokan Karate since 2015/2016** and earned your **Black Belt Diploma**.
   - Won at an **International Tournament in Ukraine** (conducted by the MSAC — Military and Sports All-Round Competitions branch) alongside local and national medals.
3. **Astrophysics & Space Science:**
   - Long-standing personal interest in astrophysics, sonar/radar physics (`Sudarshan-Chakra`), and hardware-software integration.
4. **Creative Media, Video Compositing & 3D:**
   - Skilled in **Premiere Pro, After Effects, photo editing, and 3D modeling in Autodesk Maya**.
5. **Minecraft & Gaming:**
   - Love for Minecraft (which we can nod to subtly as a hardware/logic module or inspectable detail without making the site look childish to corporate reviewers).

---

## 8. Quick Questions / Confirmations Before We Design the Teenage Engineering PC Portfolio

1. **LinkedIn Details:** Since LinkedIn blocks automated unauthenticated scraping, is there anything on your LinkedIn (`/in/sumukhaupadhyaya/`)—like specific **honors/awards, certifications, test scores, or a new role/headline**—that isn't listed above?
2. **Project Lineup Check:**
   - On GitHub, **VeloCell** is your **Kotlin + Spring Boot + gRPC + PostgreSQL Slack-style real-time chat engine** (which is super impressive and matches your Auxia/Kotlin/gRPC stack!), whereas `portfolio-data.ts` currently describes VeloCell as a "Rust/WASM cellular automaton". Should we update **VeloCell** to its real Kotlin + gRPC architecture?
   - Would you also like to feature **RVCE-events** (Kotlin Modular Monolith + Protobuf + Next.js 16) and **Git-Clone-With-DSA** (C) alongside **Overwatch**, **Heli-XR**, and **Project BAGH**?
3. **Your Personal PC / Laptop Rig Specs (Optional):**
   - Since we're building a **Teenage Engineering-inspired PC / Hardware Blueprint** where each hardware module represents a section of your life, what are the actual specs of your personal laptop/PC or daily-driver gear (CPU, GPU, RAM, OS/Distro, Keyboard, etc.) so we can engrave your real specs right onto the schematic?
