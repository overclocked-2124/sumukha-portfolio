import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Minus,
  Plus,
} from "lucide-react";
import {
  credibilityStrip,
  educationList,
  experienceList,
  featuredTalk,
  offClockSpecs,
  profile,
  projects,
  skillsMatrix,
  type ProjectCaseStudy,
} from "@/data/profile";
import { CatalogueMotion } from "@/components/catalogue-motion";
import { CopyEmailButton } from "@/components/copy-email-button";
import { catalogueFontVariables } from "@/components/home-catalogue-fonts";
import { LiveIstClock } from "@/components/live-ist-clock";
import { NotesReader } from "@/components/notes-reader";
import { ProjectExperiment } from "@/components/project-experiment";
import { SpecInspector } from "@/components/spec-inspector";
import styles from "@/components/home-catalogue.module.css";

const COLLABORATIVE_CREDIT_BY_SLUG: Record<string, string> = {
  "rvce-coding-bootkit":
    "Co-maintained with Vivaan Hooda and Vidisha Dewan · Clone Quest co-lead",
  "project-bagh": "Team lead",
  "heli-xr": "Team ALPHA-Q · RVCE Experiential Learning",
  "rvce-events": "Core architect",
  "sip-2025-suite": "Lead coordinator & developer",
  "hackemon-security-suite": "Lead organizer & challenge author",
};

const FEATURED_HOOK_BY_SLUG: Record<string, string> = {
  chipcheck: "How quickly can a test bench find a hidden fault?",
  velocell: "A chat server that saves each message before broadcasting it.",
  "overwatch-userspace-edr":
    "A Linux monitor that traces one process at a time.",
  "rvce-coding-bootkit":
    "Open-source CS handbook and legacy modernization competition.",
};

const FEATURED_DISCLOSURE_LABEL: Record<
  string,
  { closed: string; open: string }
> = {
  chipcheck: {
    closed: "Compare search results",
    open: "Hide search results",
  },
  velocell: {
    closed: "Replay a message",
    open: "Hide message replay",
  },
  "overwatch-userspace-edr": {
    closed: "Inspect event categories",
    open: "Hide event categories",
  },
  "rvce-coding-bootkit": {
    closed: "Browse curriculum & event",
    open: "Hide curriculum & event",
  },
};

const MORE_DISPLAY_NAME_BY_SLUG: Record<string, string> = {
  "project-bagh": "Project BAGH",
  "heli-xr": "Heli-XR",
  "rvce-events": "RVCE Events Platform",
  "git-clone-with-dsa": "Git-DSA in C99",
  "sip-2025-suite": "RVCE SIP 2025",
  "hackemon-security-suite": "Hackemon CTF & SQLi Sandbox",
};

const MORE_QUALIFIER_BY_SLUG: Record<string, string> = {
  "project-bagh": "Acoustic wildlife telemetry",
  "heli-xr": "AR/VR voice diagnostics",
  "rvce-events": "Campus event platform",
  "git-clone-with-dsa": "C99 version control engine",
  "sip-2025-suite": "Freshman orientation portals",
  "hackemon-security-suite": "Campus CTF & SQLi labs",
};

const SPREAD_OFFSET_CLASSES: Array<
  "spreadLeft" | "spreadRight" | "spreadCenterLeft" | "spreadCenterRight"
> = ["spreadLeft", "spreadRight", "spreadCenterLeft", "spreadCenterRight"];

const AWARDS_AND_LEADERSHIP = [
  {
    label: "Coding Club RVCE",
    detail:
      "Vice President (2026–2027). Co-led Clone Quest 2025 (~180 students, ~50 teams), coordinated AI Builders Day Workshop 2025, directed Hackemon CTF & CloneFest, and mentored ~40–50 juniors.",
  },
  {
    label: "Student Induction Programme 2025",
    detail:
      "Lead Coordinator and developer operating three live Next.js portals for 1,200+ incoming RVCE freshmen and 100+ volunteers.",
  },
  {
    label: "RVCE-Coding-Bootkit",
    detail:
      "87 GitHub stars and 18 forks across 21 open-source CS curriculum modules, co-maintained with Vivaan Hooda and Vidisha Dewan.",
  },
  {
    label: "Ullman Fireside Chat",
    detail:
      "Co-moderated a live discussion on AI and programming careers with Turing Award Laureate Prof. Jeffrey D. Ullman and RVCE Principal Dr. K. N. Subramanya.",
  },
  {
    label: "Shotokan Karate",
    detail:
      "Black Belt diploma holder (practicing since 2015) and medalist at the International MSAC Tournament in Ukraine.",
  },
  {
    label: "Competitive Programming",
    detail: `LeetCode (${profile.leetcodeHandle}): ${profile.leetcodeSolved}.`,
  },
];

function ProjectTitleDisplay({
  title,
  stackedSubtitle = false,
}: {
  title: string;
  stackedSubtitle?: boolean;
}) {
  const parenIndex = title.indexOf(" (");
  if (parenIndex > 0 && title.endsWith(")")) {
    const main = title.slice(0, parenIndex);
    const alt = title.slice(parenIndex + 2, -1);
    return (
      <>
        <span>{main}</span>{" "}
        <span className={styles.projectTitleQualifier}>{alt}</span>
      </>
    );
  }
  const dashIndex = title.indexOf(" — ");
  if (dashIndex > 0) {
    const main = title.slice(0, dashIndex);
    const sub = title.slice(dashIndex + 3);
    if (stackedSubtitle) {
      return (
        <>
          <span>{main}</span>
          <span className={styles.projectTitleSubtitle}>{sub}</span>
        </>
      );
    }
    return (
      <>
        <span>{main}</span>{" "}
        <span className={styles.projectTitleQualifier}>{sub}</span>
      </>
    );
  }
  const ampIndex = title.indexOf(" & ");
  if (stackedSubtitle && ampIndex > 0) {
    const main = title.slice(0, ampIndex);
    const sub = title.slice(ampIndex);
    return (
      <>
        <span>{main}</span>
        <span className={styles.projectTitleSubtitle}>{sub}</span>
      </>
    );
  }
  return <>{title}</>;
}

function DisclosureCue({
  closedLabel,
  openLabel,
}: {
  closedLabel: string;
  openLabel: string;
}) {
  return (
    <span className={styles.cueWrap}>
      <span className={styles.cueClosed}>
        <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>{closedLabel}</span>
      </span>
      <span className={styles.cueOpen}>
        <Minus size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>{openLabel}</span>
      </span>
    </span>
  );
}

function FeaturedProjectEntry({
  project,
  index,
}: {
  project: ProjectCaseStudy;
  index: number;
}) {
  const credit = COLLABORATIVE_CREDIT_BY_SLUG[project.slug];
  const hook = FEATURED_HOOK_BY_SLUG[project.slug] ?? project.subtitle;
  const disclosureLabels = FEATURED_DISCLOSURE_LABEL[project.slug] ?? {
    closed: "Explore details",
    open: "Hide details",
  };
  const offsetClass =
    SPREAD_OFFSET_CLASSES[index] ?? SPREAD_OFFSET_CLASSES[0];
  const isLead = index === 0;

  return (
    <article
      className={`${styles.featuredItem} ${styles[offsetClass]}`}
      data-reveal="true"
    >
      <div className={styles.featuredScrim}>
        <div className={styles.featuredTop}>
          <div className={styles.featuredCopy}>
            <h3
              className={
                isLead ? styles.projectTitleLead : styles.projectTitle
              }
            >
              <Link
                href={`/projects/${project.slug}`}
                className={styles.projectTitleLink}
              >
                <ProjectTitleDisplay title={project.title} stackedSubtitle />
              </Link>
            </h3>

            <p className={styles.featuredHook}>{hook}</p>

            <Link
              href={`/projects/${project.slug}`}
              className={styles.caseStudyQuietLink}
            >
              <span>Case study</span>
              <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <details className={styles.featuredDisclosure}>
          <summary className={styles.featuredSummary}>
            <DisclosureCue
              closedLabel={disclosureLabels.closed}
              openLabel={disclosureLabels.open}
            />
          </summary>

          <div className={styles.featuredPanel}>
            <div className={styles.featuredExperimentCol}>
              <ProjectExperiment slug={project.slug} />
            </div>

            <div className={styles.featuredMetaCol}>
              <div className={styles.panelSection}>
                <span className={styles.panelLabel}>Recorded outcome</span>
                <p className={styles.panelText}>{project.outcome}</p>
              </div>

              <div className={styles.panelSection}>
                <span className={styles.panelLabel}>Role &amp; credit</span>
                <p className={styles.panelCredit}>
                  {credit ?? project.ownership} ·{" "}
                  <span className={styles.numericMeta}>{project.year}</span>
                </p>
              </div>

              <div className={styles.panelLinks}>
                {project.referenceUrl && (
                  <a
                    href={project.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.actionMuted}
                  >
                    <span>{project.referenceLabel ?? "Reference"}</span>
                    <ExternalLink
                      size={13}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                )}

                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.actionMuted}
                  >
                    <span>Live demo</span>
                    <ExternalLink
                      size={13}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                )}

                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.actionMuted}
                >
                  <span>Source</span>
                  <ExternalLink
                    size={13}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className={styles.panelSpecWrap}>
                <SpecInspector slug={project.slug} spec={project.spec} />
                <p className={styles.panelStack} translate="no">
                  {project.fullStack.join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </details>
      </div>
    </article>
  );
}

export function HomeCatalogue() {
  const featuredProjects = projects.filter((p) => p.featured);
  const additionalProjects = projects.filter((p) => !p.featured);

  return (
    <CatalogueMotion className={`${catalogueFontVariables} ${styles.catalogue}`}>
      {/* 1. Selected Work & More Projects (#projects) */}
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className={`${styles.section} ${styles.sectionProjects} ${styles.horizonEntry}`}
      >
        <div className={styles.container}>
          <div className={styles.chapterHeader}>
            <h2 id="projects-heading" className={styles.chapterTitle}>
              Selected Work
            </h2>

            <a href="#more-projects" className={styles.chapterJump}>
              <span>More projects</span>
              <ArrowDown size={14} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </div>

          <div className={styles.featuredList}>
            {featuredProjects.map((project, index) => (
              <FeaturedProjectEntry
                key={project.slug}
                project={project}
                index={index}
              />
            ))}
          </div>

          <div
            id="more-projects"
            className={styles.moreBlock}
            aria-labelledby="more-projects-heading"
          >
            <h3 id="more-projects-heading" className={styles.subSectionLabel}>
              More projects
            </h3>

            <div className={styles.moreList}>
              {additionalProjects.map((project) => {
                const credit = COLLABORATIVE_CREDIT_BY_SLUG[project.slug];
                const displayName =
                  MORE_DISPLAY_NAME_BY_SLUG[project.slug] ?? project.title;
                const qualifier =
                  MORE_QUALIFIER_BY_SLUG[project.slug] ?? project.category;

                return (
                  <details key={project.slug} className={styles.moreItem}>
                    <summary className={styles.moreSummary}>
                      <span className={styles.moreTitleGroup}>
                        <span className={styles.moreTitle}>{displayName}</span>
                        <span className={styles.moreQualifier}>
                          {qualifier}
                        </span>
                      </span>

                      <span className={styles.moreToggle}>
                        <DisclosureCue
                          closedLabel="Details"
                          openLabel="Close"
                        />
                      </span>
                    </summary>

                    <div className={styles.morePanel}>
                      <div className={styles.moreLeadRow}>
                        <p className={styles.panelText}>{project.outcome}</p>
                        {displayName !== project.title && (
                          <p className={styles.panelCredit}>{project.title}</p>
                        )}
                      </div>

                      <div className={styles.morePanelGrid}>
                        <div className={styles.moreSpecGroup}>
                          <span className={styles.panelLabel}>Problem</span>
                          <p className={styles.moreSpecText}>
                            {project.spec.problem}
                          </p>
                        </div>

                        <div className={styles.moreSpecGroup}>
                          <span className={styles.panelLabel}>
                            Architecture &amp; trade-off
                          </span>
                          <p className={styles.moreSpecText}>
                            {project.spec.architecture}
                          </p>
                        </div>

                        <div className={styles.moreSpecGroup}>
                          <span className={styles.panelLabel}>Result</span>
                          <p className={styles.moreSpecText}>
                            {project.spec.evaluation}
                          </p>
                        </div>

                        <div className={styles.moreSpecGroup}>
                          <span className={styles.panelLabel}>Limits</span>
                          <p className={styles.moreSpecText}>
                            {project.spec.limitations}
                          </p>
                        </div>
                      </div>

                      <div className={styles.moreFooter}>
                        <div className={styles.moreMeta}>
                          <span className={styles.panelCredit}>
                            {credit ?? project.ownership} ·{" "}
                            <span className={styles.numericMeta}>
                              {project.year}
                            </span>
                          </span>
                          <span className={styles.panelStack} translate="no">
                            {project.fullStack.join(" · ")}
                          </span>
                        </div>

                        <div className={styles.panelLinks}>
                          <Link
                            href={`/projects/${project.slug}`}
                            className={styles.actionPrimary}
                          >
                            <span>Read case study</span>
                            <ArrowRight
                              size={14}
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          </Link>

                          {project.demoUrl && (
                            <a
                              href={project.demoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.actionMuted}
                            >
                              <span>Live demo</span>
                              <ExternalLink
                                size={13}
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </a>
                          )}

                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.actionMuted}
                          >
                            <span>Source</span>
                            <ExternalLink
                              size={13}
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. About (#overview) */}
      <section
        id="overview"
        aria-labelledby="overview-heading"
        className={`${styles.section} ${styles.sectionOverview}`}
      >
        <div className={styles.container}>
          <div className={styles.chapterHeader}>
            <h2 id="overview-heading" className={styles.chapterTitle}>
              About
            </h2>

            <div className={styles.clockWrap}>
              <LiveIstClock location={profile.location} />
            </div>
          </div>

          <div className={styles.overviewContent} data-reveal="true">
            <p className={styles.bioLead}>
              I study Information Science at R.V. College of Engineering and
              concurrently pursue a&nbsp;BS in Data Science at IIT Madras.
            </p>

            <p className={styles.bioBody}>
              Across two internships at Auxia and one at FindInbox, I have
              worked on object-level access control with zero-downtime database
              rollouts, BigQuery self-serve ingestion RPCs, shared-contract CRM
              integrations, and CI merge gates. Outside internship work, I build
              low-level Linux security tooling in C, stateful gRPC services in
              Kotlin, and adaptive hardware verification harnesses.
            </p>

            <details className={styles.inlineDisclosure}>
              <summary className={styles.subtleSummary}>
                <DisclosureCue
                  closedLabel="Background & links"
                  openLabel="Hide background"
                />
              </summary>

              <div className={styles.aboutPanel}>
                <div className={styles.aboutStandingGrid}>
                  <div className={styles.disclosureItem}>
                    <span className={styles.panelLabel}>RVCE</span>
                    <span className={styles.standingText}>
                      B.E. Information Science ·{" "}
                      <span className={styles.numericMeta}>9.69 CGPA</span>{" "}
                      through 4th Semester
                    </span>
                  </div>
                  <div className={styles.disclosureItem}>
                    <span className={styles.panelLabel}>IIT Madras</span>
                    <span className={styles.standingText}>
                      BS in Data Science ·{" "}
                      <span className={styles.numericMeta}>9.15 GPA</span>
                    </span>
                  </div>
                </div>

                <ul
                  className={styles.credibilityLedger}
                  aria-label="Selected highlights"
                >
                  {credibilityStrip.map((item) => (
                    <li key={item.label} className={styles.credibilityRow}>
                      <a href={item.href} className={styles.credibilityLink}>
                        <span className={styles.credibilityLabel}>
                          {item.label}
                        </span>
                        <span className={styles.credibilityDetail}>
                          {item.detail}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className={styles.disclosureGrid}>
                  {offClockSpecs.map((spec) => (
                    <div key={spec.label} className={styles.disclosureItem}>
                      <span className={styles.panelLabel}>{spec.label}</span>
                      <span className={styles.disclosureValue}>
                        {spec.value}
                      </span>
                      <p className={styles.disclosureDetail}>{spec.detail}</p>
                    </div>
                  ))}
                </div>

                <div className={styles.aboutContactRow}>
                  <CopyEmailButton
                    email={profile.email}
                    className={styles.copyEmailOverride}
                  />

                  <div className={styles.socialLinks}>
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionMuted}
                    >
                      <span>GitHub</span>
                      <ArrowUpRight
                        size={13}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionMuted}
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight
                        size={13}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      href={profile.kaggleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionMuted}
                    >
                      <span>Kaggle</span>
                      <ArrowUpRight
                        size={13}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      href={profile.leetcodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionMuted}
                    >
                      <span>LeetCode</span>
                      <ArrowUpRight
                        size={13}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* 3. Résumé: Experience, Education & Technical Stack (#experience) */}
      <section
        id="experience"
        aria-labelledby="experience-heading"
        className={`${styles.section} ${styles.sectionExperience}`}
      >
        <div className={styles.container}>
          <div className={styles.expHeaderSpread}>
            <h2 id="experience-heading" className={styles.chapterTitle}>
              Résumé
            </h2>

            <a
              href={profile.resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.resumeButton}
            >
              <FileText size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Résumé PDF</span>
            </a>
          </div>

          <div className={styles.expList} data-reveal="true">
            {experienceList.map((exp, idx) => (
              <details
                key={`${exp.company}-${idx}`}
                className={styles.expItem}
              >
                <summary className={styles.expSummary}>
                  <span className={styles.expDateCol}>
                    <span className={styles.expTimeline}>{exp.timeline}</span>
                  </span>

                  <span className={styles.expIdentityCol}>
                    <span className={styles.expCompany}>{exp.company}</span>
                    <span className={styles.expRole}>{exp.role}</span>
                  </span>

                  <span className={styles.moreToggle}>
                    <DisclosureCue closedLabel="Details" openLabel="Close" />
                  </span>
                </summary>

                <div className={styles.expPanel}>
                  <p className={styles.expLocationLine}>
                    {exp.location} · {exp.summary}
                  </p>

                  <ul className={styles.bulletList}>
                    {exp.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className={styles.bulletItem}>
                        <span aria-hidden="true" className={styles.bulletDash}>
                          –
                        </span>
                        <span className={styles.bulletText}>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <p className={styles.panelStack} translate="no">
                    {exp.stack.join(" · ")}
                  </p>
                </div>
              </details>
            ))}
          </div>

          <div className={styles.eduBlock} aria-labelledby="education-heading">
            <h3 id="education-heading" className={styles.subSectionLabel}>
              Education
            </h3>

            {educationList.map((edu) => (
              <div key={edu.institution} className={styles.eduRow}>
                <div className={styles.eduMeta}>
                  <span className={styles.eduTimeline}>{edu.timeline}</span>
                </div>

                <div className={styles.eduMain}>
                  <span className={styles.eduSchool}>{edu.institution}</span>
                  <span className={styles.eduDegree}>{edu.degree}</span>
                </div>

                <span className={styles.eduGrade}>{edu.grade}</span>
              </div>
            ))}
          </div>

          <div className={styles.resumeDisclosures}>
            <details className={styles.inlineDisclosure}>
              <summary className={styles.subtleSummary}>
                <DisclosureCue
                  closedLabel="Skills & technical stack"
                  openLabel="Hide skills"
                />
              </summary>

              <div className={styles.skillsGrid}>
                {skillsMatrix.map((group) => (
                  <div key={group.group} className={styles.skillGroup}>
                    <span className={styles.panelLabel}>{group.group}</span>
                    <p className={styles.skillList} translate="no">
                      {group.items.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </details>

            <details className={styles.inlineDisclosure}>
              <summary className={styles.subtleSummary}>
                <DisclosureCue
                  closedLabel="Leadership, awards & highlights"
                  openLabel="Hide highlights"
                />
              </summary>

              <div className={styles.awardsList}>
                {AWARDS_AND_LEADERSHIP.map((item) => (
                  <div key={item.label} className={styles.awardRow}>
                    <span className={styles.panelLabel}>{item.label}</span>
                    <p className={styles.disclosureDetail}>{item.detail}</p>
                  </div>
                ))}
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* 4. Writing & Talks (#writing) */}
      <section
        id="writing"
        aria-labelledby="writing-heading"
        className={`${styles.section} ${styles.sectionWriting}`}
      >
        <div className={styles.container}>
          <div className={styles.chapterHeader}>
            <h2 id="writing-heading" className={styles.chapterTitle}>
              Writing
            </h2>
          </div>

          <article className={styles.talkFolio} data-reveal="true">
            <div className={styles.talkMeta}>
              <span className={styles.panelLabel}>Featured talk</span>
              <span className={styles.talkRole}>{featuredTalk.role}</span>
            </div>

            <div className={styles.talkBody}>
              <h3 className={styles.talkTitle}>{featuredTalk.title}</h3>
              <p className={styles.talkSpeakers}>
                With {featuredTalk.speakers} · {featuredTalk.venue}
              </p>

              <div className={styles.talkLinks}>
                <a
                  href={featuredTalk.pressUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.actionMuted}
                >
                  <span>EdexLive press</span>
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </a>
                <a
                  href={featuredTalk.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.actionMuted}
                >
                  <span>YouTube recording</span>
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>

          <div className={styles.notesBlock}>
            <h3 className={styles.subSectionLabel}>Engineering notes</h3>
            <div className={styles.notesReaderSlot}>
              <NotesReader />
            </div>
          </div>

          <div
            className={styles.exitHorizonRule}
            data-exit-horizon-rule="true"
            aria-hidden="true"
          />
        </div>
      </section>
    </CatalogueMotion>
  );
}
