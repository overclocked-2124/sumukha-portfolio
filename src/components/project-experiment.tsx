"use client";

import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/profile";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import styles from "@/components/project-experiment.module.css";

export interface ProjectExperimentProps {
  slug: string;
}

export function ProjectExperiment({ slug }: ProjectExperimentProps) {
  switch (slug) {
    case "chipcheck":
      return <ChipCheckExperiment />;
    case "velocell":
      return <VeloCellExperiment />;
    case "overwatch-userspace-edr":
      return <OverwatchExperiment />;
    case "rvce-coding-bootkit":
      return <BootkitExperiment />;
    default:
      return null;
  }
}

/* ---------------------------------------------------------
 * 1. ChipCheck — Simulated discovery comparison chart
 * Reads directly from projects[chipcheck].caseStudy.evalTable
 * --------------------------------------------------------- */

interface ParsedDiscovery {
  ep30: number | null;
  ep50: number | null;
  annotation: string | null;
  raw: string;
}

function parseDiscoveryCell(raw: string | undefined): ParsedDiscovery {
  const safe = raw?.trim() ?? "";
  if (!safe) {
    return { ep30: null, ep50: null, annotation: null, raw: "" };
  }

  const pctMatches = Array.from(safe.matchAll(/(\d+(?:\.\d+)?)\s*%/g));
  const ep30 = pctMatches[0] ? clampPct(Number(pctMatches[0][1])) : null;
  const ep50 = pctMatches[1] ? clampPct(Number(pctMatches[1][1])) : null;
  const parenMatch = safe.match(/\(([^)]+)\)/);

  return {
    ep30,
    ep50,
    annotation: parenMatch ? parenMatch[1].trim() : null,
    raw: safe,
  };
}

function clampPct(value: number): number | null {
  if (!Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, value));
}

function ChipCheckExperiment() {
  const project = projects.find((p) => p.slug === "chipcheck");
  const evalTable = project?.caseStudy.evalTable;
  const [benchmarkId, setBenchmarkId] = useState<string>("B1w");
  const [episode, setEpisode] = useState<"30" | "50">("50");
  const headingId = useId();

  const rowsById = new Map<string, string[]>();
  if (evalTable) {
    for (const row of evalTable.rows) {
      if (row[0]) rowsById.set(row[0], row);
    }
  }

  const availableModes = [
    { id: "B1w", label: "Wider island (B1w)" },
    { id: "B2", label: "Cliff reset (B2)" },
  ].filter((m) => rowsById.has(m.id));

  const activeRow =
    rowsById.get(benchmarkId) ??
    (availableModes[0] ? rowsById.get(availableModes[0].id) : undefined);

  const seriesDefs = [
    { key: "random", label: "Random", runs: "500 runs", colIndex: 2 },
    { key: "tpe", label: "Optuna TPE", runs: "500 runs", colIndex: 3 },
    { key: "gpbo", label: "GP-BO", runs: "120 runs", colIndex: 4 },
  ] as const;

  const parsedSeries = seriesDefs.map((s) => ({
    ...s,
    data: parseDiscoveryCell(activeRow?.[s.colIndex]),
  }));

  const randomVal =
    episode === "30"
      ? parsedSeries[0].data.ep30
      : parsedSeries[0].data.ep50;
  const tpeVal =
    episode === "30"
      ? parsedSeries[1].data.ep30
      : parsedSeries[1].data.ep50;
  const gpboVal =
    episode === "30"
      ? parsedSeries[2].data.ep30
      : parsedSeries[2].data.ep50;

  let summaryText = "Select a simulated benchmark to compare planners.";
  if (activeRow) {
    if (randomVal === null || tpeVal === null) {
      summaryText =
        "Partial discovery data recorded for this episode budget. Missing cells are shown honestly without interpolation.";
    } else if (activeRow[0] === "B2") {
      const diff = tpeVal - randomVal;
      summaryText = `At episode ${episode}, Optuna TPE trails Random by ${Math.abs(diff)} percentage points (${tpeVal}% vs. ${randomVal}%). Without a precursor gradient, the surrogate over-samples healthy regions.`;
    } else {
      const tpeDiff = tpeVal - randomVal;
      const gpboPart =
        gpboVal !== null ? ` GP-BO reaches ${gpboVal}%.` : "";
      summaryText = `At episode ${episode}, Optuna TPE leads Random by +${tpeDiff} percentage points (${tpeVal}% vs. ${randomVal}%).${gpboPart}`;
    }
  }

  return (
    <figure className={styles.root} aria-labelledby={headingId}>
      <div className={styles.inner}>
        <div className={styles.eyebrowRow}>
          <figcaption id={headingId} className={styles.figureTitle}>
            Discovery rate by episode budget
          </figcaption>
          <span className={styles.figureCaveat}>Simulated data</span>
        </div>

        {!evalTable || !activeRow ? (
          <p className={styles.emptyState}>
            Benchmark evaluation rows are not available for ChipCheck.
          </p>
        ) : (
          <>
            <div className={styles.chipControls}>
              <Tabs
                value={activeRow[0]}
                onValueChange={(next) => {
                  if (typeof next === "string") setBenchmarkId(next);
                }}
                className={styles.tabsRoot}
              >
                <TabsList
                  variant="line"
                  activateOnFocus
                  aria-label="Simulated fault landscape"
                  className={styles.tabList}
                >
                  {availableModes.map((mode) => (
                    <TabsTrigger
                      key={mode.id}
                      value={mode.id}
                      className={styles.tabTrigger}
                    >
                      {mode.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <div
                role="group"
                aria-label="Episode budget"
                className={styles.episodeSwitch}
              >
                <Button
                  variant="ghost"
                  size="xs"
                  aria-pressed={episode === "30"}
                  onClick={() => setEpisode("30")}
                  className={styles.episodeBtn}
                >
                  30 ep
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  aria-pressed={episode === "50"}
                  onClick={() => setEpisode("50")}
                  className={styles.episodeBtn}
                >
                  50 ep
                </Button>
              </div>
            </div>

            <div className={styles.plotArea}>
              <div className={styles.plotHeaderRow}>
                <span className={styles.plotShapeLabel}>
                  {activeRow[1] ?? "Unspecified failure shape"}
                </span>
                <div className={styles.plotLegend} aria-hidden="true">
                  <span className={styles.legendItem}>
                    <span className={styles.legendRing} />
                    30 ep
                  </span>
                  <span className={styles.legendItem}>
                    <span className={styles.legendSolid} />
                    50 ep
                  </span>
                </div>
              </div>

              <div
                className={styles.seriesRows}
                role="list"
                aria-label={`${activeRow[0]} discovery rates at 30 and 50 episodes`}
              >
                {parsedSeries.map((s) => {
                  const has30 = s.data.ep30 !== null;
                  const has50 = s.data.ep50 !== null;
                  const primaryVal = episode === "30" ? s.data.ep30 : s.data.ep50;
                  const otherVal = episode === "30" ? s.data.ep50 : s.data.ep30;
                  const otherLabel = episode === "30" ? "50 ep" : "30 ep";
                  const minPct =
                    has30 && has50 ? Math.min(s.data.ep30!, s.data.ep50!) : 0;
                  const spanPct =
                    has30 && has50 ? Math.abs(s.data.ep50! - s.data.ep30!) : 0;

                  const isTpe = s.key === "tpe";
                  const isRandom = s.key === "random";

                  return (
                    <div
                      key={s.key}
                      role="listitem"
                      className={styles.seriesRow}
                    >
                      <div className={styles.seriesNameGroup}>
                        <span
                          className={`${styles.seriesName} ${
                            isTpe
                              ? styles.seriesNameTpe
                              : isRandom
                                ? styles.seriesNameRandom
                                : ""
                          }`}
                        >
                          {s.label}
                        </span>
                        <span className={styles.seriesRuns}>{s.runs}</span>
                      </div>

                      <div className={styles.track} aria-hidden="true">
                        <div className={styles.trackInner}>
                          <div className={styles.trackAxis} />
                          {[25, 50, 75].map((tick) => (
                            <div
                              key={tick}
                              className={styles.trackTick}
                              style={{ left: `${tick}%` }}
                            />
                          ))}

                          {!has30 && !has50 ? (
                            <span className={styles.missingBar}>No data</span>
                          ) : (
                            <>
                              {has30 && has50 && (
                                <div
                                  className={`${styles.trackSpan} ${
                                    isTpe
                                      ? styles.trackSpanTpe
                                      : isRandom
                                        ? styles.trackSpanRandom
                                        : styles.trackSpanGpbo
                                  }`}
                                  style={{
                                    left: `${minPct}%`,
                                    width: `${spanPct}%`,
                                  }}
                                />
                              )}

                              {has30 && (
                                <span
                                  className={`${styles.markerDot} ${styles.markerHollow} ${
                                    isTpe
                                      ? styles.markerHollowTpe
                                      : isRandom
                                        ? styles.markerHollowRandom
                                        : ""
                                  } ${
                                    episode === "30"
                                      ? styles.markerActive
                                      : styles.markerDim
                                  }`}
                                  style={{ left: `${s.data.ep30}%` }}
                                />
                              )}
                              {has50 && (
                                <span
                                  className={`${styles.markerDot} ${styles.markerSolid} ${
                                    isTpe
                                      ? styles.markerSolidTpe
                                      : isRandom
                                        ? styles.markerSolidRandom
                                        : ""
                                  } ${
                                    episode === "50"
                                      ? styles.markerActive
                                      : styles.markerDim
                                  }`}
                                  style={{ left: `${s.data.ep50}%` }}
                                />
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div className={styles.seriesValue}>
                        <span
                          className={`${styles.seriesPrimaryVal} ${
                            isTpe ? styles.seriesPrimaryTpe : ""
                          }`}
                        >
                          {primaryVal !== null ? `${primaryVal}%` : "N/A"}
                        </span>
                        <span className={styles.seriesSecondaryVal}>
                          {otherVal !== null
                            ? `${otherLabel === "30 ep" ? "30" : "50"} ep · ${otherVal}%`
                            : "No data"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={styles.axisLabels} aria-hidden="true">
                <span />
                <div className={styles.axisScale}>
                  <span>0%</span>
                  <span className={styles.axisMidMinor}>25%</span>
                  <span className={styles.axisMidMajor}>50%</span>
                  <span className={styles.axisMidMinor}>75%</span>
                  <span>100%</span>
                </div>
                <span />
              </div>
            </div>

            <div className={styles.statCallout} aria-live="polite">
              <p className={styles.captionNote}>{summaryText}</p>
              {parsedSeries[1].data.annotation && (
                <span className={styles.statNoteTag}>
                  Negative finding logged: Optuna TPE {parsedSeries[1].data.annotation}
                </span>
              )}
              <p className={styles.captionMeta}>
                Source: ChipCheck evalTable · 1,220-point simulated OLED/LED space (not physical silicon).
              </p>
            </div>
          </>
        )}
      </div>
    </figure>
  );
}

/* ---------------------------------------------------------
 * 2. VeloCell — Write-first delivery & idempotent retry trace
 * --------------------------------------------------------- */

type VcPhase =
  | "initial-complete"
  | "retry-dedup"
  | "step-1"
  | "step-2"
  | "step-3"
  | "step-4";

interface VcMetrics {
  attempts: number;
  rows: number;
  broadcasts: number;
  deduped: number;
}

const VC_SAMPLE_ID = "msg-7f3a-9c12";

function VeloCellExperiment() {
  const headingId = useId();
  const [phase, setPhase] = useState<VcPhase>("initial-complete");
  const [metrics, setMetrics] = useState<VcMetrics>({
    attempts: 1,
    rows: 1,
    broadcasts: 1,
    deduped: 0,
  });
  const [statusMessage, setStatusMessage] = useState(
    `Attempt 1 committed ${VC_SAMPLE_ID} to PostgreSQL before fan-out. 1 row persisted, 1 broadcast sent.`
  );

  const handleRetrySameId = () => {
    setMetrics((prev) => ({
      attempts: prev.attempts + 1,
      rows: 1,
      broadcasts: 1,
      deduped: prev.deduped + 1,
    }));
    setPhase("retry-dedup");
    setStatusMessage(
      `Retried ${VC_SAMPLE_ID}. PostgreSQL primary-key check deduplicated the write. Persisted rows stayed 1 and no duplicate broadcast was sent.`
    );
  };

  const handleStep = () => {
    if (phase === "step-1") {
      setPhase("step-2");
      setStatusMessage("Step 2: ConnectStream passes the frame into @Transactional MessageProcessor.");
      return;
    }
    if (phase === "step-2") {
      setPhase("step-3");
      setStatusMessage("Step 3: PostgreSQL checks the client UUID primary key and commits 1 row before any broadcast.");
      return;
    }
    if (phase === "step-3") {
      setPhase("step-4");
      setMetrics({ attempts: 1, rows: 1, broadcasts: 1, deduped: 0 });
      setStatusMessage("Step 4: Durability barrier crossed. VeloCellRegistry fans out once to online room subscribers.");
      return;
    }
    // Start a fresh step-through from Client
    setPhase("step-1");
    setMetrics({ attempts: 1, rows: 0, broadcasts: 0, deduped: 0 });
    setStatusMessage(`Step 1: Client emits ClientEvent carrying ${VC_SAMPLE_ID} over ConnectStream.`);
  };

  const handleReset = () => {
    setPhase("initial-complete");
    setMetrics({ attempts: 1, rows: 1, broadcasts: 1, deduped: 0 });
    setStatusMessage(
      `Reset to first send. ${VC_SAMPLE_ID} persisted once and fanned out once to online room peers.`
    );
  };

  const isRetry = phase === "retry-dedup";
  const stepIndex =
    phase === "step-1"
      ? 1
      : phase === "step-2"
        ? 2
        : phase === "step-3"
          ? 3
          : 5;

  const nodeState = (
    order: number
  ): "active" | "passed" | "dedup" | "halted" | "dim" => {
    if (isRetry) {
      if (order < 4) return "passed";
      if (order === 4) return "dedup";
      return "halted";
    }
    if (phase === "initial-complete" || phase === "step-4") {
      return order === 5 ? "active" : "passed";
    }
    if (order < stepIndex) return "passed";
    if (order === stepIndex) return "active";
    return "dim";
  };

  const nodes = [
    {
      order: 1,
      name: "Client",
      tag: isRetry ? "retry same UUID" : "ClientEvent",
      detail: isRetry
        ? `Re-sends ${VC_SAMPLE_ID} after transient drop.`
        : `Assigns UUID primary key (${VC_SAMPLE_ID}) before sending.`,
    },
    {
      order: 2,
      name: "ConnectStream",
      tag: "gRPC bidi HTTP/2",
      detail: "Validates sender and room membership on the live stream.",
    },
    {
      order: 3,
      name: "MessageProcessor",
      tag: "@Transactional",
      detail: "Enforces write-first commit before any subscriber fan-out.",
    },
    {
      order: 4,
      name: "PostgreSQL",
      tag: isRetry ? "PK conflict · no-op" : "1 row committed",
      detail: isRetry
        ? "Existing UUID primary key blocks a second write cleanly."
        : "Persists message as the ordered system of record.",
      highlight: true,
    },
    {
      order: 5,
      name: "VeloCellRegistry",
      tag: isRetry ? "skipped" : "Channel<ServerEvent>",
      detail: isRetry
        ? "Fan-out aborted because the write was deduplicated."
        : "Bounded per-user coroutine channels deliver once to online peers.",
    },
  ];

  const getStepClass = (state: ReturnType<typeof nodeState>) => {
    switch (state) {
      case "active":
        return styles.vcNodeActive;
      case "passed":
        return styles.vcNodePassed;
      case "dedup":
        return styles.vcNodeDedup;
      case "halted":
        return `${styles.vcNodeHalted} ${styles.vcNodeDim}`;
      case "dim":
        return styles.vcNodeDim;
    }
  };

  return (
    <figure className={styles.root} aria-labelledby={headingId}>
      <div className={styles.inner}>
        <div className={styles.eyebrowRow}>
          <figcaption id={headingId} className={styles.figureTitle}>
            Write-first delivery &amp; retry path
          </figcaption>
          <span className={styles.figureCaveat}>Illustration</span>
        </div>

        <div className={styles.vcIdBar}>
          <span>
            Client ID: <span className={styles.vcIdValue}>{VC_SAMPLE_ID}</span>
          </span>
          <span>Single-node model</span>
        </div>

        <div className={styles.vcMetrics} role="status" aria-live="polite">
          <div className={styles.vcMetricCell}>
            <span className={styles.vcMetricLabel}>Send attempts</span>
            <span className={styles.vcMetricValue}>{metrics.attempts}</span>
          </div>
          <div className={styles.vcMetricCell}>
            <span className={styles.vcMetricLabel}>Persisted rows</span>
            <span className={styles.vcMetricValue}>{metrics.rows}</span>
          </div>
          <div className={styles.vcMetricCell}>
            <span className={styles.vcMetricLabel}>Duplicates blocked</span>
            <span
              className={`${styles.vcMetricValue} ${
                metrics.deduped > 0 ? styles.vcMetricAccent : ""
              }`}
            >
              {metrics.deduped}
            </span>
          </div>
        </div>

        <ol className={styles.vcSequence} aria-label="Message delivery path">
          {nodes.map((node) => {
            const state = nodeState(node.order);
            const showBarrierBefore = node.order === 5;
            return (
              <li key={node.name}>
                {showBarrierBefore && (
                  <div className={styles.vcBarrier} aria-hidden="true">
                    <span className={styles.vcBarrierRule} />
                    <span>
                      {isRetry
                        ? "stopped at durability barrier"
                        : "durability barrier"}
                    </span>
                    <span className={styles.vcBarrierRule} />
                  </div>
                )}

                <div className={`${styles.vcStep} ${getStepClass(state)}`}>
                  <div className={styles.vcRailCol} aria-hidden="true">
                    <span className={styles.vcNodeDot} />
                    {node.order < 4 && <span className={styles.vcRailLine} />}
                  </div>

                  <div className={styles.vcNodeContent}>
                    <div className={styles.vcNodeHead}>
                      <span className={styles.vcNodeName}>{node.name}</span>
                      <span
                        className={`${styles.vcNodeTag} ${
                          state === "dedup" || (node.highlight && isRetry)
                            ? styles.vcNodeTagAccent
                            : state === "passed" || state === "active"
                              ? styles.vcNodeTagStar
                              : ""
                        }`}
                      >
                        {node.tag}
                      </span>
                    </div>
                    <p className={styles.vcNodeDetail}>{node.detail}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className={styles.actionRow}>
          <Button
            variant="default"
            size="sm"
            onClick={handleRetrySameId}
            className={styles.btnPrimary}
          >
            Retry same ID
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleStep}
            className={styles.btnOutline}
          >
            {phase === "step-1" || phase === "step-2" || phase === "step-3"
              ? "Next step"
              : "Trace steps"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className={styles.btnQuiet}
          >
            Reset
          </Button>
        </div>

        <p className={styles.captionNote} aria-live="polite">
          {statusMessage}
        </p>

        <p className={styles.vcOffStream}>
          Off-stream unary RPC: <code>GetRoomHistory()</code> fetches the last
          50 persisted rows separately so history never starves live frames.
          Broadcasts sent: {metrics.broadcasts}.
        </p>
      </div>
    </figure>
  );
}

/* ---------------------------------------------------------
 * 3. Overwatch — Educational repo-documented event viewer
 * No offensive commands, fake logs, or remote data.
 * --------------------------------------------------------- */

interface EventCategorySpec {
  id: string;
  label: string;
  shortHint: string;
  activeStage: 0 | 1 | 2 | 3;
  documentedScope: string;
  interpretation: string;
  limitation: string;
}

const OVERWATCH_STAGES = [
  { name: "tracer.c", role: "entry / exit stop" },
  { name: "decoder.c", role: "ABI registers" },
  { name: "memory.c", role: "PEEKDATA reads" },
  { name: "enforcer.c", role: "heuristic alert" },
] as const;

const OVERWATCH_CATEGORIES: EventCategorySpec[] = [
  {
    id: "sensitive-files",
    label: "Sensitive file opens",
    shortHint: "path rule",
    activeStage: 2,
    documentedScope: "Credential and SSH paths documented in repo tests: /etc/shadow, ~/.ssh",
    interpretation:
      "At syscall entry, the tracer decodes the path pointer from child memory via PTRACE_PEEKDATA so it can flag attempts to read protected account or key material without a kernel module.",
    limitation:
      "Seeing a path open does not confirm exfiltration. ACTION_BLOCK is a logged stub and does not rewrite orig_rax to abort the syscall.",
  },
  {
    id: "temp-exec",
    label: "Temp-path execution",
    shortHint: "exec path",
    activeStage: 1,
    documentedScope: "World-writable locations documented in repo tests: /tmp, /dev/shm",
    interpretation:
      "Monitors execution requests pointing into temporary or shared-memory directories where binaries are rarely installed on standard Linux hosts.",
    limitation:
      "Build tools and installers legitimately execute from temporary paths. Single-PID tracing does not follow descendants across fork, clone, or vfork.",
  },
  {
    id: "reverse-shell-ports",
    label: "Socket & port heuristics",
    shortHint: "sockaddr",
    activeStage: 3,
    documentedScope: "Documented test cases: netcat invocations and ports 4444, 5555, 31337",
    interpretation:
      "Reconstructs child-space sockaddr structs from userspace memory and checks destination ports against a small heuristic list of common test reverse-shell ports.",
    limitation:
      "Port-based heuristics miss traffic on standard ports and can flag benign local test listeners. No remote packet capture is performed.",
  },
  {
    id: "proc-mem",
    label: "Process memory access",
    shortHint: "procfs",
    activeStage: 2,
    documentedScope: "Documented test case: /proc/pid/mem access attempts",
    interpretation:
      "Flags attempts by the traced process to open procfs memory pseudo-files that expose another process's virtual address space.",
    limitation:
      "Debuggers and crash reporters legitimately read procfs. Hardcoded to the x86_64 Linux ABI, with per-word PTRACE_PEEKDATA latency under heavy I/O.",
  },
];

function OverwatchExperiment() {
  const headingId = useId();
  const [activeId, setActiveId] = useState<string>(OVERWATCH_CATEGORIES[0].id);
  const current =
    OVERWATCH_CATEGORIES.find((c) => c.id === activeId) ??
    OVERWATCH_CATEGORIES[0];

  return (
    <figure className={styles.root} aria-labelledby={headingId}>
      <div className={styles.inner}>
        <div className={styles.eyebrowRow}>
          <figcaption id={headingId} className={styles.figureTitle}>
            Observed Linux event categories
          </figcaption>
          <span className={styles.figureCaveat}>Educational reference</span>
        </div>

        <div
          className={styles.owStageStrip}
          aria-label="Overwatch 4-stage userspace ptrace pipeline"
        >
          {OVERWATCH_STAGES.map((stage, idx) => {
            const isHighlighted = current.activeStage === idx;
            return (
              <div
                key={stage.name}
                className={`${styles.owStageItem} ${
                  isHighlighted ? styles.owStageActive : ""
                }`}
              >
                <span className={styles.owStageName}>{stage.name}</span>
                <span className={styles.owStageRole}>{stage.role}</span>
              </div>
            );
          })}
        </div>

        <Tabs
          orientation="vertical"
          value={current.id}
          onValueChange={(next) => {
            if (typeof next === "string") setActiveId(next);
          }}
          className={styles.owTabsRoot}
        >
          <TabsList
            variant="line"
            activateOnFocus
            aria-label="Documented event categories"
            className={styles.owTabList}
          >
            {OVERWATCH_CATEGORIES.map((cat) => (
              <TabsTrigger
                key={cat.id}
                value={cat.id}
                className={styles.owTabTrigger}
              >
                <span>{cat.label}</span>
                <span className={styles.owTabHint}>{cat.shortHint}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {OVERWATCH_CATEGORIES.map((cat) => (
            <TabsContent
              key={cat.id}
              value={cat.id}
              keepMounted
              className={styles.owPanel}
            >
              <div className={styles.owBlock}>
                <span className={styles.owBlockLabel}>Documented scope</span>
                <span className={styles.owExamples}>{cat.documentedScope}</span>
              </div>

              <div className={styles.owBlock}>
                <span className={styles.owBlockLabel}>
                  Plain-language reading
                </span>
                <p className={styles.captionNote}>{cat.interpretation}</p>
              </div>

              <div className={styles.owBlock}>
                <span
                  className={`${styles.owBlockLabel} ${styles.owLimitLabel}`}
                >
                  Limitation
                </span>
                <p className={styles.captionNote}>{cat.limitation}</p>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        <p className={styles.captionMeta}>
          Single-PID userspace prototype · no live system logs, commands, or remote telemetry.
        </p>
      </div>
    </figure>
  );
}

/* ---------------------------------------------------------
 * 4. RVCE-Coding-Bootkit & Clone Quest — Split dossier
 * Verified topics & workflow strictly from profile.ts
 * --------------------------------------------------------- */

const BOOTKIT_CORE_TOPICS = [
  "DSA",
  "OS/DBMS",
  "Networks",
  "AI/ML",
  "Git",
  "React",
  "Cloud-DevOps",
];

const CLONE_QUEST_WORKFLOW = [
  {
    title: "Legacy problem statements",
    meta: "PHP / C to full-stack",
    detail:
      "First-year teams modernized legacy open-source repositories into current web applications.",
  },
  {
    title: "Automated repository locks",
    meta: "Deadline workflow",
    detail:
      "Scheduled lock scripts closed participating GitHub forks at each milestone boundary.",
  },
  {
    title: "Weekly 100-point rubric",
    meta: "3 milestones",
    detail:
      "Structured judging evaluated team progress across three consecutive weeks.",
  },
];

function BootkitExperiment() {
  const headingId = useId();
  const project = projects.find((p) => p.slug === "rvce-coding-bootkit");
  const repoUrl =
    project?.repoUrl ?? "https://github.com/codingclubrvce/RVCE-Coding-Bootkit";
  const eventUrl =
    project?.referenceUrl ?? "https://codingclubrvce.com/events/clone-quest-2025";

  return (
    <figure className={styles.root} aria-labelledby={headingId}>
      <div className={styles.inner}>
        <div className={styles.eyebrowRow}>
          <figcaption id={headingId} className={styles.figureTitle}>
            Curriculum &amp; event material
          </figcaption>
          <span className={styles.figureCaveat}>Coding Club RVCE</span>
        </div>

        <Tabs defaultValue="curriculum" className={styles.tabsRoot}>
          <TabsList
            variant="line"
            activateOnFocus
            aria-label="Bootkit and Clone Quest material"
            className={styles.tabList}
          >
            <TabsTrigger value="curriculum" className={styles.tabTrigger}>
              Bootkit curriculum
            </TabsTrigger>
            <TabsTrigger value="clone-quest" className={styles.tabTrigger}>
              Clone Quest 2025
            </TabsTrigger>
          </TabsList>

          <TabsContent value="curriculum" keepMounted className={styles.inner}>
            <div className={styles.bkStats}>
              <div className={styles.bkStat}>
                <span className={`${styles.bkStatValue} ${styles.bkStatAccent}`}>
                  87
                </span>
                <span className={styles.bkStatLabel}>GitHub stars</span>
              </div>
              <div className={styles.bkStat}>
                <span className={styles.bkStatValue}>18</span>
                <span className={styles.bkStatLabel}>Forks</span>
              </div>
              <div className={styles.bkStat}>
                <span className={styles.bkStatValue}>21</span>
                <span className={styles.bkStatLabel}>Resource folders</span>
              </div>
            </div>

            <div className={styles.owBlock}>
              <span className={styles.owBlockLabel}>
                Highlighted resource tracks
              </span>
              <ul className={styles.bkTopicList}>
                {BOOTKIT_CORE_TOPICS.map((topic) => (
                  <li key={topic} className={styles.bkTopicItem}>
                    <span className={styles.bkTopicDot} aria-hidden="true" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className={styles.captionNote}>
              Plain folder-scoped Markdown modules on GitHub for zero-friction
              cloning and pull requests. Co-maintained with Vivaan Hooda and
              Vidisha Dewan.
            </p>

            <p className={styles.captionMeta}>
              Limit: volunteer cadence requires periodic syllabus sync on
              fast-moving topics like Cloud-DevOps and React.
            </p>
          </TabsContent>

          <TabsContent value="clone-quest" keepMounted className={styles.inner}>
            <div className={styles.bkStats}>
              <div className={styles.bkStat}>
                <span className={`${styles.bkStatValue} ${styles.bkStatAccent}`}>
                  ~180
                </span>
                <span className={styles.bkStatLabel}>Students</span>
              </div>
              <div className={styles.bkStat}>
                <span className={styles.bkStatValue}>~50</span>
                <span className={styles.bkStatLabel}>Freshman teams</span>
              </div>
              <div className={styles.bkStat}>
                <span className={styles.bkStatValue}>3 wk</span>
                <span className={styles.bkStatLabel}>Duration</span>
              </div>
            </div>

            <ol className={styles.bkWorkflow}>
              {CLONE_QUEST_WORKFLOW.map((item) => (
                <li key={item.title} className={styles.bkWorkflowItem}>
                  <div className={styles.bkWorkflowHead}>
                    <span className={styles.bkWorkflowTitle}>{item.title}</span>
                    <span className={styles.bkWorkflowMeta}>{item.meta}</span>
                  </div>
                  <p className={styles.captionNote}>{item.detail}</p>
                </li>
              ))}
            </ol>

            <p className={styles.captionMeta}>
              Limit: automated repo-lock scripts assume uniform GitHub fork
              naming conventions from participating teams.
            </p>
          </TabsContent>
        </Tabs>

        <div className={styles.sourceLinks}>
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.sourceLink}
          >
            <span>Bootkit repository</span>
            <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
          </a>
          <a
            href={eventUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.sourceLink}
          >
            <span>Clone Quest event</span>
            <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>
      </div>
    </figure>
  );
}
