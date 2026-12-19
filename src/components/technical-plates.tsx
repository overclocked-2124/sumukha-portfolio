export function HorizonMark({ className }: { className?: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2.25 11.75H15.75"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M5.25 11.75A3.75 3.75 0 0 1 12.75 11.75"
        fill="currentColor"
      />
      <path
        d="M3.65 11.75A5.35 5.35 0 0 1 14.35 11.75"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <path
        d="M9 3.75V5.15"
        stroke="var(--color-accent)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Horizon404Plate() {
  return (
    <figure className="w-full max-w-[460px] flex flex-col gap-2">
      <svg
        viewBox="0 0 460 92"
        role="img"
        aria-labelledby="horizon-404-title"
        className="w-full h-auto text-[var(--color-ink)]"
        fill="none"
      >
        <title id="horizon-404-title">
          Minimalist engraved horizon arc diagram marking route not found
        </title>
        <line
          x1="0"
          y1="86"
          x2="460"
          y2="86"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.35"
        />
        <path
          d="M158 86 A72 72 0 0 1 302 86"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.22"
        />
        <path
          d="M174 86 A56 56 0 0 1 286 86"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.42"
          strokeDasharray="3 4"
        />
        <path
          d="M192 86 A38 38 0 0 1 268 86"
          fill="currentColor"
        />
        <line
          x1="120"
          y1="86"
          x2="340"
          y2="86"
          stroke="var(--color-accent)"
          strokeWidth="1.5"
        />
        <line
          x1="230"
          y1="12"
          x2="230"
          y2="32"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.35"
        />
      </svg>
      <figcaption className="flex items-center justify-between gap-4 font-mono text-xs text-[var(--color-muted)]">
        <span>route unresolved</span>
        <span>HTTP 404</span>
      </figcaption>
    </figure>
  );
}

interface ChipCheckDatum {
  id: string;
  label: string;
  note: string;
  random: [number, number];
  tpe: [number, number];
  gpbo: [number, number];
  highlight?: boolean;
}

const CHIPCHECK_DATA: ChipCheckDatum[] = [
  {
    id: "B1a",
    label: "Gradient island (~3.25 V)",
    note: "partial precursor",
    random: [11, 18],
    tpe: [39, 72],
    gpbo: [62, 86],
  },
  {
    id: "B1b",
    label: "Gradient island",
    note: "target-state precursor only",
    random: [11, 18],
    tpe: [35, 65],
    gpbo: [28, 41],
  },
  {
    id: "B1w",
    label: "Wider gradient island",
    note: "11 failing points",
    random: [25, 39],
    tpe: [83, 99],
    gpbo: [91, 98],
  },
  {
    id: "B2",
    label: "Cliff reset (3.15-3.18 V)",
    note: "zero precursor, TPE p=0.004",
    random: [17, 29],
    tpe: [14, 20],
    gpbo: [15, 22],
    highlight: true,
  },
];

export function ChipCheckDiscoveryPlate() {
  const xStart = 212;
  const xWidth = 428;
  const xAt = (pct: number) => xStart + (pct / 100) * xWidth;

  return (
    <figure className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
      <div className="px-4 sm:px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] flex flex-wrap items-baseline justify-between gap-2 text-xs font-mono">
        <span className="text-[var(--color-ink)] font-medium">
          Plate I. Simulated Fault Discovery Rates (30 to 50 Episodes)
        </span>
        <span className="text-[var(--color-muted)]">
          Hollow dot = 30 ep · Solid dot = 50 ep
        </span>
      </div>

      {/* Mobile / compact native HTML dumbbell chart (zero horizontal scroll) */}
      <div className="md:hidden p-4 flex flex-col gap-4">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-mono pb-2 border-b border-[var(--color-border)]">
          <span className="inline-flex items-center gap-1.5 text-[var(--color-muted)]">
            <span aria-hidden="true" className="w-3 border-t-2 border-dashed border-[var(--color-muted)]" />
            Random (500)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--color-accent)] font-medium">
            <span aria-hidden="true" className="w-3 border-t-2 border-[var(--color-accent)]" />
            Optuna TPE (500)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--color-ink)]">
            <span aria-hidden="true" className="w-3 border-t-2 border-[var(--color-ink)]" />
            GP-BO (120)
          </span>
        </div>

        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {CHIPCHECK_DATA.map((d) => {
            const series = [
              {
                name: "Random",
                vals: d.random,
                colorClass: "text-[var(--color-muted)]",
                barColor: "var(--color-muted)",
                dashed: true,
              },
              {
                name: "TPE",
                vals: d.tpe,
                colorClass: "text-[var(--color-accent)] font-medium",
                barColor: "var(--color-accent)",
                dashed: false,
              },
              {
                name: "GP-BO",
                vals: d.gpbo,
                colorClass: "text-[var(--color-ink)]",
                barColor: "var(--color-ink)",
                dashed: false,
              },
            ];

            return (
              <div
                key={d.id}
                className={
                  d.highlight
                    ? "py-3.5 -mx-4 px-4 bg-[var(--color-surface-subtle)] flex flex-col gap-2.5"
                    : "py-3.5 first:pt-1 flex flex-col gap-2.5"
                }
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                      {d.id}
                    </span>
                    <span className="font-sans text-xs text-[var(--color-muted)]">
                      {d.label}
                    </span>
                  </div>
                  <span
                    className={
                      d.highlight
                        ? "font-mono text-[11px] font-medium text-[var(--color-accent)]"
                        : "font-mono text-[11px] text-[var(--color-muted)]"
                    }
                  >
                    {d.note}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {series.map((s) => (
                    <div key={s.name} className="grid grid-cols-[54px_1fr_54px] items-center gap-2">
                      <span className={`font-mono text-[11px] ${s.colorClass}`}>
                        {s.name}
                      </span>
                      <div className="relative h-4 flex items-center" aria-hidden="true">
                        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-[var(--color-border)]" />
                        <div
                          className="absolute top-1/2 -translate-y-1/2"
                          style={{
                            left: `${s.vals[0]}%`,
                            width: `${Math.max(s.vals[1] - s.vals[0], 0)}%`,
                            borderTopWidth: "2px",
                            borderTopStyle: s.dashed ? "dashed" : "solid",
                            borderTopColor: s.barColor,
                          }}
                        />
                        <span
                          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 size-2 rounded-full border-[1.5px] bg-[var(--color-surface)]"
                          style={{
                            left: `${s.vals[0]}%`,
                            borderColor: s.barColor,
                          }}
                        />
                        <span
                          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 size-2 rounded-full"
                          style={{
                            left: `${s.vals[1]}%`,
                            backgroundColor: s.barColor,
                          }}
                        />
                      </div>
                      <span className={`font-mono text-[11px] text-right tabular-nums ${s.colorClass}`}>
                        {s.vals[0]}/{s.vals[1]}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-[54px_1fr_54px] gap-2 pt-1 font-mono text-[11px] text-[var(--color-muted)]">
          <span />
          <div className="flex justify-between">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
          <span />
        </div>
        <p className="text-center font-mono text-[11px] text-[var(--color-muted)]">
          1,220-point simulated OLED/LED emulator space
        </p>
      </div>

      {/* Tablet & desktop engraved SVG plate */}
      <div className="hidden md:block p-5 sm:p-6">
        <svg
          viewBox="0 0 700 322"
          role="img"
          aria-labelledby="chipcheck-plate-title chipcheck-plate-desc"
          className="w-full h-auto text-[var(--color-ink)]"
          fill="none"
        >
          <title id="chipcheck-plate-title">
            ChipCheck simulated fault discovery rate comparison at 30 and 50 episodes
          </title>
          <desc id="chipcheck-plate-desc">
            Dumbbell chart comparing Random, Optuna TPE, and GP-BO across B1a, B1b, B1w gradient islands and B2 cliff reset. On B2 with zero precursor, TPE trails Random (14% and 20% versus 17% and 29%, p=0.004).
          </desc>

          {/* Grid ticks */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const x = xAt(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={32}
                  x2={x}
                  y2={264}
                  stroke="currentColor"
                  strokeOpacity={tick === 0 ? 0.55 : 0.14}
                  strokeWidth={tick === 0 ? 1.2 : 1}
                  strokeDasharray={tick === 0 ? undefined : "2 3"}
                />
                <text
                  x={x}
                  y={284}
                  textAnchor="middle"
                  fill="var(--color-muted)"
                  className="font-mono"
                  fontSize="11"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Legend */}
          <g transform="translate(212, 14)" className="font-mono" fontSize="11">
            <line x1="0" y1="0" x2="18" y2="0" stroke="var(--color-muted)" strokeWidth="1.5" strokeDasharray="3 2" />
            <circle cx="18" cy="0" r="3" fill="var(--color-muted)" />
            <text x="25" y="3.5" fill="var(--color-muted)">Random (500)</text>

            <line x1="138" y1="0" x2="156" y2="0" stroke="var(--color-accent)" strokeWidth="2" />
            <circle cx="156" cy="0" r="3" fill="var(--color-accent)" />
            <text x="163" y="3.5" fill="var(--color-accent)">Optuna TPE (500)</text>

            <line x1="298" y1="0" x2="316" y2="0" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="316" cy="0" r="3" fill="currentColor" />
            <text x="323" y="3.5" fill="currentColor">GP-BO (120)</text>
          </g>

          {CHIPCHECK_DATA.map((d, idx) => {
            const groupY = 50 + idx * 56;
            const rows: Array<{
              y: number;
              vals: [number, number];
              color: string;
              dashed?: boolean;
              width: number;
            }> = [
              { y: groupY, vals: d.random, color: "var(--color-muted)", dashed: true, width: 1.5 },
              { y: groupY + 14, vals: d.tpe, color: "var(--color-accent)", width: 2 },
              { y: groupY + 28, vals: d.gpbo, color: "currentColor", width: 1.75 },
            ];

            return (
              <g key={d.id}>
                {d.highlight && (
                  <rect
                    x="0"
                    y={groupY - 12}
                    width="698"
                    height="52"
                    rx="4"
                    fill="var(--color-surface-subtle)"
                  />
                )}
                {idx > 0 && !d.highlight && (
                  <line
                    x1="0"
                    y1={groupY - 14}
                    x2="698"
                    y2={groupY - 14}
                    stroke="var(--color-border)"
                    strokeWidth="1"
                  />
                )}
                <text
                  x="10"
                  y={groupY + 5}
                  fill="var(--color-ink)"
                  className="font-mono"
                  fontSize="12.5"
                  fontWeight="600"
                >
                  {d.id}
                </text>
                <text
                  x="10"
                  y={groupY + 19}
                  fill="var(--color-muted)"
                  className="font-mono"
                  fontSize="10.5"
                >
                  {d.label}
                </text>
                <text
                  x="10"
                  y={groupY + 32}
                  fill={d.highlight ? "var(--color-accent)" : "var(--color-muted)"}
                  className="font-mono"
                  fontSize="10.5"
                >
                  {d.note}
                </text>

                {rows.map((row, rIdx) => {
                  const x1 = xAt(row.vals[0]);
                  const x2 = xAt(row.vals[1]);
                  return (
                    <g key={rIdx}>
                      <line
                        x1={x1}
                        y1={row.y}
                        x2={x2}
                        y2={row.y}
                        stroke={row.color}
                        strokeWidth={row.width}
                        strokeDasharray={row.dashed ? "3 2" : undefined}
                      />
                      <circle
                        cx={x1}
                        cy={row.y}
                        r="3.4"
                        fill="var(--color-surface)"
                        stroke={row.color}
                        strokeWidth="1.5"
                      />
                      <circle
                        cx={x2}
                        cy={row.y}
                        r="3.4"
                        fill={row.color}
                      />
                      <text
                        x={x2 + 8}
                        y={row.y + 3.5}
                        fill={row.color}
                        className="font-mono"
                        fontSize="10.5"
                      >
                        {row.vals[0]}/{row.vals[1]}%
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          <text
            x="426"
            y="309"
            textAnchor="middle"
            fill="var(--color-muted)"
            className="font-mono"
            fontSize="11"
          >
            Simulated fault discovery rate (1,220-point OLED/LED emulator space)
          </text>
        </svg>
      </div>

      <figcaption className="px-4 sm:px-6 py-3 border-t border-[var(--color-border)] text-xs text-[var(--color-muted)] leading-relaxed text-pretty">
        All values are simulated campaigns from the ChipCheck benchmark suite, not measurements on physical silicon. Precursor-guided adaptive planners dominate gradient islands (B1w reaches 99% vs. 39% random by episode 50, log-rank p &lt; 0.0001), yet underperform random sampling when no precursor exists (B2 cliff reset: 14% vs. 17% at 30 episodes, p = 0.004).
      </figcaption>
    </figure>
  );
}

export function VeloCellSequencePlate() {
  const nodes = [
    { x: 16, w: 118, title: "Client", sub: "UUID PK generated" },
    { x: 214, w: 130, title: "ConnectStream", sub: "gRPC bidi HTTP/2" },
    { x: 404, w: 140, title: "MessageProcessor", sub: "@Transactional" },
    { x: 622, w: 122, title: "PostgreSQL", sub: "system of record" },
  ];

  return (
    <figure className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
      <div className="px-4 sm:px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] flex flex-wrap items-baseline justify-between gap-2 text-xs font-mono">
        <span className="text-[var(--color-ink)] font-medium">
          Plate I. Write-First, Broadcast-Second Message Flow
        </span>
        <span className="text-[var(--color-muted)]">
          velocell.proto · single-node proof
        </span>
      </div>

      {/* Mobile vertical sequence flow (zero horizontal scroll) */}
      <div className="md:hidden p-4 flex flex-col gap-3">
        <ol className="m-0 p-0 list-none flex flex-col">
          {[
            { title: "Client", sub: "UUID PK generated", step: "ClientEvent" },
            { title: "ConnectStream", sub: "gRPC bidi HTTP/2", step: "verify" },
            { title: "MessageProcessor", sub: "@Transactional", step: "1. commit", accentArrow: true },
            { title: "PostgreSQL", sub: "system of record", accentBox: true },
          ].map((item, idx) => (
            <li key={item.title} className="flex flex-col items-stretch">
              <div
                className={
                  item.accentBox
                    ? "px-3.5 py-2.5 rounded-md border-[1.5px] border-[var(--color-accent)] bg-[var(--color-canvas)] flex items-baseline justify-between gap-2"
                    : "px-3.5 py-2.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-canvas)] flex items-baseline justify-between gap-2"
                }
              >
                <span className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                  {item.title}
                </span>
                <span className="font-mono text-[11px] text-[var(--color-muted)] text-right">
                  {item.sub}
                </span>
              </div>
              {idx < 3 && (
                <div className="pl-4 py-1 flex items-center gap-2 font-mono text-[11px]">
                  <span
                    aria-hidden="true"
                    className={
                      item.accentArrow
                        ? "text-[var(--color-accent)]"
                        : "text-[var(--color-muted)]"
                    }
                  >
                    ↓
                  </span>
                  <span
                    className={
                      item.accentArrow
                        ? "text-[var(--color-accent)] font-medium"
                        : "text-[var(--color-muted)]"
                    }
                  >
                    {item.step}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="border-y border-dashed border-[var(--color-accent)] py-2 text-center font-mono text-[11px] font-semibold text-[var(--color-accent)]">
          durability barrier (duplicate UUID = no-op)
        </div>

        <ol className="m-0 p-0 list-none flex flex-col">
          <li className="pl-4 pb-1 flex items-center gap-2 font-mono text-[11px] text-[var(--color-muted)]">
            <span aria-hidden="true">↓</span>
            <span>persisted</span>
          </li>
          <li>
            <div className="px-3.5 py-2.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-canvas)] flex items-baseline justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                VeloCellRegistry
              </span>
              <span className="font-mono text-[11px] text-[var(--color-muted)] text-right">
                Channel&lt;ServerEvent&gt;
              </span>
            </div>
          </li>
          <li className="pl-4 py-1 flex items-center gap-2 font-mono text-[11px] text-[var(--color-muted)]">
            <span aria-hidden="true">↓</span>
            <span>2. fan-out (evict slow)</span>
          </li>
          <li>
            <div className="px-3.5 py-2.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-canvas)] flex items-baseline justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                Online Room Peers
              </span>
              <span className="font-mono text-[11px] text-[var(--color-muted)] text-right">
                live subscribers only
              </span>
            </div>
          </li>
        </ol>

        <div className="pt-3 border-t border-[var(--color-border)] flex flex-col gap-0.5 font-mono text-[11px]">
          <span className="text-[var(--color-muted)]">Off-stream unary path (never starves live stream):</span>
          <span className="text-[var(--color-ink)] font-medium">
            GetRoomHistory() -&gt; last 50 persisted rows
          </span>
        </div>
      </div>

      {/* Tablet & desktop SVG schematic */}
      <div className="hidden md:block p-5 sm:p-6">
        <svg
          viewBox="0 0 760 258"
          role="img"
          aria-labelledby="velocell-plate-title velocell-plate-desc"
          className="w-full h-auto text-[var(--color-ink)]"
          fill="none"
        >
          <title id="velocell-plate-title">
            VeloCell Write-First Broadcast-Second gRPC sequence schematic
          </title>
          <desc id="velocell-plate-desc">
            Incoming ClientEvent frames travel over ConnectStream into a transactional MessageProcessor that commits to PostgreSQL with client-generated UUID deduplication before VeloCellRegistry fans out to bounded coroutine channels. GetRoomHistory fetches the last 50 persisted rows separately over a unary RPC.
          </desc>

          <defs>
            <marker
              id="arrow-ink"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 1 L7 4 L0 7" stroke="currentColor" strokeWidth="1.2" fill="none" />
            </marker>
            <marker
              id="arrow-accent"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 1 L7 4 L0 7" stroke="var(--color-accent)" strokeWidth="1.2" fill="none" />
            </marker>
          </defs>

          {/* Top primary row nodes */}
          {nodes.map((n) => (
            <g key={n.title}>
              <rect
                x={n.x}
                y={28}
                width={n.w}
                height={50}
                rx="6"
                fill="var(--color-canvas)"
                stroke={n.title === "PostgreSQL" ? "var(--color-accent)" : "var(--color-rule-strong)"}
                strokeWidth={n.title === "PostgreSQL" ? "1.5" : "1"}
              />
              <text
                x={n.x + n.w / 2}
                y={50}
                textAnchor="middle"
                fill="currentColor"
                className="font-mono"
                fontSize="11.5"
                fontWeight="600"
              >
                {n.title}
              </text>
              <text
                x={n.x + n.w / 2}
                y={66}
                textAnchor="middle"
                fill="var(--color-muted)"
                className="font-mono"
                fontSize="10"
              >
                {n.sub}
              </text>
            </g>
          ))}

          {/* Write-First arrows with generous non-overlapping label gaps */}
          <line x1="134" y1="53" x2="212" y2="53" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arrow-ink)" />
          <text x="174" y="44" textAnchor="middle" fill="var(--color-muted)" className="font-mono" fontSize="10">
            ClientEvent
          </text>

          <line x1="344" y1="53" x2="402" y2="53" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arrow-ink)" />
          <text x="374" y="44" textAnchor="middle" fill="var(--color-muted)" className="font-mono" fontSize="10">
            verify
          </text>

          <line x1="544" y1="53" x2="620" y2="53" stroke="var(--color-accent)" strokeWidth="1.5" markerEnd="url(#arrow-accent)" />
          <text x="583" y="44" textAnchor="middle" fill="var(--color-accent)" className="font-mono" fontSize="10" fontWeight="600">
            1. commit
          </text>

          {/* Commit barrier line */}
          <line
            x1="16"
            y1="110"
            x2="744"
            y2="110"
            stroke="var(--color-accent)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <rect x="234" y="99" width="292" height="22" fill="var(--color-surface)" />
          <text
            x="380"
            y="114"
            textAnchor="middle"
            fill="var(--color-accent)"
            className="font-mono"
            fontSize="10.5"
            fontWeight="600"
          >
            durability barrier (duplicate UUID = no-op)
          </text>

          {/* Return from PG to Registry */}
          <path
            d="M683 78 V162 H546"
            stroke="currentColor"
            strokeWidth="1.2"
            markerEnd="url(#arrow-ink)"
          />
          <text x="673" y="142" textAnchor="end" fill="var(--color-muted)" className="font-mono" fontSize="10">
            persisted
          </text>

          {/* Broadcast row */}
          <rect
            x="356"
            y="137"
            width="188"
            height="50"
            rx="6"
            fill="var(--color-canvas)"
            stroke="var(--color-rule-strong)"
            strokeWidth="1"
          />
          <text
            x="450"
            y="159"
            textAnchor="middle"
            fill="currentColor"
            className="font-mono"
            fontSize="11.5"
            fontWeight="600"
          >
            VeloCellRegistry
          </text>
          <text
            x="450"
            y="175"
            textAnchor="middle"
            fill="var(--color-muted)"
            className="font-mono"
            fontSize="10"
          >
            bounded Channel&lt;ServerEvent&gt;
          </text>

          <line x1="356" y1="162" x2="196" y2="162" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arrow-ink)" />
          <text x="276" y="153" textAnchor="middle" fill="var(--color-muted)" className="font-mono" fontSize="10">
            2. fan-out (evict slow)
          </text>

          <rect
            x="16"
            y="137"
            width="178"
            height="50"
            rx="6"
            fill="var(--color-canvas)"
            stroke="var(--color-rule-strong)"
            strokeWidth="1"
          />
          <text
            x="105"
            y="159"
            textAnchor="middle"
            fill="currentColor"
            className="font-mono"
            fontSize="11.5"
            fontWeight="600"
          >
            Online Room Peers
          </text>
          <text
            x="105"
            y="175"
            textAnchor="middle"
            fill="var(--color-muted)"
            className="font-mono"
            fontSize="10"
          >
            live subscribers only
          </text>

          {/* Off-stream Unary lane */}
          <line x1="16" y1="210" x2="744" y2="210" stroke="var(--color-border)" strokeWidth="1" />
          <text x="16" y="236" fill="var(--color-muted)" className="font-mono" fontSize="10.5">
            Off-stream unary path:
          </text>
          <text x="172" y="236" fill="currentColor" className="font-mono" fontSize="10.5" fontWeight="500">
            GetRoomHistory() -&gt; last 50 persisted rows
          </text>
          <text x="744" y="236" textAnchor="end" fill="var(--color-muted)" className="font-mono" fontSize="10.5">
            never starves live stream
          </text>
        </svg>
      </div>

      <figcaption className="px-4 sm:px-6 py-3 border-t border-[var(--color-border)] text-xs text-[var(--color-muted)] leading-relaxed text-pretty">
        Because PostgreSQL commits before broadcast, a JVM crash immediately after the barrier never produces unpersisted ghost messages. Bounded coroutine buffers protect heap memory by dropping and reconnecting slow consumers instead of queueing unbounded events.
      </figcaption>
    </figure>
  );
}

export function OverwatchPtracePlate() {
  const stages = [
    { name: "tracer.c", detail: "PTRACE_SYSCALL\ndouble-stop" },
    { name: "decoder.c", detail: "PTRACE_GETREGS\nABI dispatch" },
    { name: "memory.c", detail: "PTRACE_PEEKDATA\nword reads" },
    { name: "enforcer.c", detail: "heuristic rules\nlog alert" },
  ];

  const regs = [
    { reg: "orig_rax", role: "syscall #" },
    { reg: "rdi", role: "arg 1" },
    { reg: "rsi", role: "arg 2" },
    { reg: "rdx", role: "arg 3" },
    { reg: "r10", role: "arg 4" },
    { reg: "r8", role: "arg 5" },
    { reg: "r9", role: "arg 6" },
    { reg: "rax", role: "return" },
  ];

  return (
    <figure className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
      <div className="px-4 sm:px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] flex flex-wrap items-baseline justify-between gap-2 text-xs font-mono">
        <span className="text-[var(--color-ink)] font-medium">
          Plate I. Userspace ptrace Loop &amp; x86_64 System V ABI Registers
        </span>
        <span className="text-[var(--color-muted)]">
          single-PID prototype · no kernel module
        </span>
      </div>

      {/* Mobile vertical pipeline & 2x4 register grid (zero horizontal scroll) */}
      <div className="md:hidden p-4 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <ol className="m-0 p-0 list-none flex flex-col">
            {stages.map((s, idx) => {
              const isAccent = idx === 2;
              return (
                <li key={s.name} className="flex flex-col">
                  <div
                    className={
                      isAccent
                        ? "px-3.5 py-2.5 rounded-md border-[1.5px] border-[var(--color-accent)] bg-[var(--color-canvas)] flex items-baseline justify-between gap-2"
                        : "px-3.5 py-2.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-canvas)] flex items-baseline justify-between gap-2"
                    }
                  >
                    <span
                      className={
                        isAccent
                          ? "font-mono text-xs font-semibold text-[var(--color-accent)]"
                          : "font-mono text-xs font-semibold text-[var(--color-ink)]"
                      }
                    >
                      {s.name}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--color-muted)] text-right">
                      {s.detail.replace("\n", " · ")}
                    </span>
                  </div>
                  {idx < stages.length - 1 && (
                    <div className="pl-4 py-0.5 font-mono text-[11px] text-[var(--color-muted)]" aria-hidden="true">
                      ↓
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="font-mono text-[11px] text-[var(--color-muted)] leading-relaxed pt-1">
            Repeats on syscall entry and exit double-stop (PTRACE_O_TRACESYSGOOD).
          </p>
        </div>

        <div className="pt-4 border-t border-[var(--color-border)] flex flex-col gap-2.5">
          <p className="font-mono text-xs font-semibold text-[var(--color-ink)]">
            x86_64 System V AMD64 ABI (struct user_regs_struct)
          </p>
          <div className="grid grid-cols-2 border border-[var(--color-rule-strong)] rounded-md overflow-hidden">
            {regs.map((item, idx) => {
              const isPrimary = idx === 0 || idx === 7;
              return (
                <div
                  key={item.reg}
                  className={`px-3 py-2 flex items-baseline justify-between gap-2 border-[var(--color-border)] ${
                    isPrimary ? "bg-[var(--color-surface-subtle)]" : "bg-[var(--color-canvas)]"
                  } ${idx % 2 === 1 ? "border-l" : ""} ${idx >= 2 ? "border-t" : ""}`}
                >
                  <span
                    className={
                      idx === 0
                        ? "font-mono text-xs font-semibold text-[var(--color-accent)]"
                        : "font-mono text-xs font-semibold text-[var(--color-ink)]"
                    }
                  >
                    {item.reg}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--color-muted)]">
                    {item.role}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tablet & desktop engraved SVG plate */}
      <div className="hidden md:block p-5 sm:p-6">
        <svg
          viewBox="0 0 720 232"
          role="img"
          aria-labelledby="overwatch-plate-title overwatch-plate-desc"
          className="w-full h-auto text-[var(--color-ink)]"
          fill="none"
        >
          <title id="overwatch-plate-title">
            Overwatch userspace ptrace supervisor stages and x86_64 ABI register map
          </title>
          <desc id="overwatch-plate-desc">
            Four sequential C modules (tracer.c, decoder.c, memory.c, enforcer.c) intercept syscall entry and exit stops, read System V AMD64 registers orig_rax through rax, and safely pull child strings via PTRACE_PEEKDATA.
          </desc>

          <defs>
            <marker
              id="overwatch-arrow"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 1 L7 4 L0 7" stroke="currentColor" strokeWidth="1.2" fill="none" />
            </marker>
          </defs>

          {/* 4-stage pipeline */}
          {stages.map((s, idx) => {
            const x = 20 + idx * 176;
            const lines = s.detail.split("\n");
            return (
              <g key={s.name}>
                <rect
                  x={x}
                  y={20}
                  width={152}
                  height={62}
                  rx="6"
                  fill="var(--color-canvas)"
                  stroke={idx === 2 ? "var(--color-accent)" : "var(--color-rule-strong)"}
                  strokeWidth={idx === 2 ? "1.5" : "1"}
                />
                <text
                  x={x + 76}
                  y={42}
                  textAnchor="middle"
                  fill={idx === 2 ? "var(--color-accent)" : "currentColor"}
                  className="font-mono"
                  fontSize="12"
                  fontWeight="600"
                >
                  {s.name}
                </text>
                <text
                  x={x + 76}
                  y={58}
                  textAnchor="middle"
                  fill="var(--color-muted)"
                  className="font-mono"
                  fontSize="10"
                >
                  {lines[0]}
                </text>
                <text
                  x={x + 76}
                  y={72}
                  textAnchor="middle"
                  fill="var(--color-muted)"
                  className="font-mono"
                  fontSize="10"
                >
                  {lines[1]}
                </text>
                {idx < stages.length - 1 && (
                  <path
                    d={`M${x + 152} 51 H${x + 174}`}
                    stroke="currentColor"
                    strokeWidth="1.2"
                    markerEnd="url(#overwatch-arrow)"
                  />
                )}
              </g>
            );
          })}

          {/* Return loop line */}
          <path
            d="M624 82 V98 H96 V84"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1"
            strokeDasharray="3 3"
            markerEnd="url(#overwatch-arrow)"
          />
          <text
            x="360"
            y="114"
            textAnchor="middle"
            fill="var(--color-muted)"
            className="font-mono"
            fontSize="10.5"
          >
            repeat on syscall entry and exit double-stop (PTRACE_O_TRACESYSGOOD)
          </text>

          {/* Divider */}
          <line x1="20" y1="132" x2="700" y2="132" stroke="var(--color-border)" strokeWidth="1" />

          {/* Register strip */}
          <text x="20" y="155" fill="var(--color-ink)" className="font-mono" fontSize="11.5" fontWeight="600">
            x86_64 System V AMD64 ABI Register Map (struct user_regs_struct)
          </text>
          {regs.map((item, idx) => {
            const x = 20 + idx * 85;
            const isPrimary = idx === 0 || idx === 7;
            return (
              <g key={item.reg}>
                <rect
                  x={x}
                  y={166}
                  width={85}
                  height={48}
                  fill={isPrimary ? "var(--color-surface-subtle)" : "var(--color-canvas)"}
                  stroke="var(--color-rule-strong)"
                  strokeWidth="1"
                />
                <text
                  x={x + 42.5}
                  y={187}
                  textAnchor="middle"
                  fill={idx === 0 ? "var(--color-accent)" : "currentColor"}
                  className="font-mono"
                  fontSize="11.5"
                  fontWeight="600"
                >
                  {item.reg}
                </text>
                <text
                  x={x + 42.5}
                  y={203}
                  textAnchor="middle"
                  fill="var(--color-muted)"
                  className="font-mono"
                  fontSize="10"
                >
                  {item.role}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption className="px-4 sm:px-6 py-3 border-t border-[var(--color-border)] text-xs text-[var(--color-muted)] leading-relaxed text-pretty">
        Child pointers in registers such as rdi cannot be dereferenced in tracer memory. memory.c reads child address space word-by-word with PTRACE_PEEKDATA, trading per-syscall context-switch overhead for zero kernel code.
      </figcaption>
    </figure>
  );
}

export function GitDsaMemoryPlate() {
  const structures = [
    {
      title: "Commits",
      ds: "Singly Linked List",
      ops: "O(1) head insert · O(n) log",
      detail: "synthetic commit DAG chain",
    },
    {
      title: "Staging Area",
      ds: "djb2 Hash Table (Chaining)",
      ops: "O(1) avg insert / lookup / del",
      detail: "avoids tombstone rehashing",
    },
    {
      title: "Stash",
      ds: "LIFO Stack",
      ops: "O(1) push / pop / peek",
      detail: "snapshot save & restore",
    },
    {
      title: "Branches",
      ds: "N-ary Parent-Child Tree",
      ops: "O(1) create · O(n) traverse",
      detail: "ANSI branch graph output",
    },
  ];

  return (
    <figure className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
      <div className="px-4 sm:px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] flex flex-wrap items-baseline justify-between gap-2 text-xs font-mono">
        <span className="text-[var(--color-ink)] font-medium">
          Plate I. C99 In-Memory Subsystem Mapping
        </span>
        <span className="text-[var(--color-muted)]">
          13 commands · Valgrind leak-checked
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 divide-[var(--color-border)]">
        {structures.map((s, idx) => (
          <div
            key={s.title}
            className={`p-5 flex flex-col gap-1.5 ${
              idx % 2 === 1 ? "sm:border-l sm:border-[var(--color-border)]" : ""
            } ${idx >= 2 ? "sm:border-t sm:border-[var(--color-border)]" : ""}`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--color-accent)]">
                {s.title}
              </span>
              <span className="font-mono text-[11px] text-[var(--color-muted)]">
                {s.detail}
              </span>
            </div>
            <p className="font-display text-base font-bold text-[var(--color-ink)]">
              {s.ds}
            </p>
            <p className="font-mono text-xs text-[var(--color-muted)]">
              {s.ops}
            </p>
          </div>
        ))}
      </div>

      <figcaption className="px-4 sm:px-6 py-3 border-t border-[var(--color-border)] text-xs text-[var(--color-muted)] leading-relaxed text-pretty">
        Every Git command operates strictly in memory for data-structure clarity; zlib object compression and on-disk SHA-1 packfiles under .git/objects are intentionally omitted.
      </figcaption>
    </figure>
  );
}
