import { useEffect, useState, useRef } from "react";
import { createTeleporter, type Teleporter } from "./teleporter";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Home, OctagonPause, Sparkles } from "lucide-react";

type Verdict = "JA JA" | "NEIN" | "UNKNOWN";

type Witness = {
  nr: number;
  verdict: Verdict;
  text: string;
};

type Figure = {
  name: string;
  pos: number;
  funktion: string;
  spruch: string;
};

/* Name ist Funktion, Funktion ist Name. */
const FIGURES: Figure[] = [
  { name: "pc", pos: 11, funktion: "befiehlt", spruch: "pc befiehlt: weiter, ein Schritt nach dem anderen." },
  { name: "pz", pos: 17, funktion: "zählt", spruch: "pz zählt die Zeugen. Keiner wird gelöscht." },
  { name: "pq", pos: 65, funktion: "erinnert", spruch: "pq erinnert: Anfang war Mitte 41, HOME 40." },
  { name: "px", pos: 71, funktion: "löst HALT", spruch: "px löst HALT. )( px — so steht es im Kern." },
];

const MITTE = 41;
const HOME = 40;

const rowOf = (pos: number) => Math.floor((pos - 1) / 9);
const colOf = (pos: number) => (pos - 1) % 9;
const posOf = (r: number, c: number) => r * 9 + c + 1;

function SchlumpfAtom({ size, spin }: { size: number; spin: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="Schlumpf-Atom"
      className="shrink-0"
    >
      {/* Atom-Bahnen: drehen sich nur mit jedem Zeugen, kein Timer */}
      <g
        style={{
          transform: `rotate(${spin}deg)`,
          transformOrigin: "60px 60px",
          transition: "transform 450ms ease",
        }}
      >
        <ellipse cx="60" cy="60" rx="56" ry="21" fill="none" stroke="var(--primary)" strokeWidth="2" opacity="0.85" />
        <ellipse cx="60" cy="60" rx="56" ry="21" fill="none" stroke="var(--ja)" strokeWidth="2" opacity="0.7" transform="rotate(60 60 60)" />
        <ellipse cx="60" cy="60" rx="56" ry="21" fill="none" stroke="#7dd0ff" strokeWidth="2" opacity="0.55" transform="rotate(120 60 60)" />
        <circle cx="116" cy="60" r="4.5" fill="var(--ja)" />
        <circle cx="32" cy="11" r="4" fill="#7dd0ff" />
        <circle cx="32" cy="109" r="4" fill="var(--primary)" />
      </g>
      {/* Mütze */}
      <path
        d="M38 44 C34 22 52 10 68 14 C84 18 88 30 84 40 C96 34 104 42 100 50 C97 57 86 56 78 52 L44 52 C36 52 36 48 38 44 Z"
        fill="var(--hat)"
      />
      {/* Kopf */}
      <ellipse cx="61" cy="70" rx="27" ry="24" fill="var(--schlumpf)" />
      {/* Ohren */}
      <ellipse cx="34" cy="70" rx="6" ry="9" fill="var(--schlumpf)" />
      <ellipse cx="88" cy="70" rx="6" ry="9" fill="var(--schlumpf)" />
      {/* Nase */}
      <ellipse cx="61" cy="76" rx="8" ry="6" fill="#57b8ff" />
      {/* Augen */}
      <ellipse cx="51" cy="64" rx="5.5" ry="7.5" fill="#fff" />
      <ellipse cx="71" cy="64" rx="5.5" ry="7.5" fill="#fff" />
      <circle cx="52.5" cy="66" r="2.6" fill="#071633" />
      <circle cx="69.5" cy="66" r="2.6" fill="#071633" />
      {/* Mund */}
      <path d="M52 87 Q61 93 70 87" fill="none" stroke="#071633" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const porter=useRef<Teleporter|null>(null);
  if(!porter.current){const t=createTeleporter({u:true,our:true,im:true,install:true,ended:true});t.registerPort('APP',e=>({nr:e.nr}));t.registerPort('VECTOR',e=>({nr:e.nr,received:true}));porter.current=t;}
  const [portStatus,setPortStatus]=useState('UNKNOWN · PORT wartet');
  const [portCount,setPortCount]=useState(0);
  async function sendElement(){const t=porter.current!;const result=await t.teleport({from:'APP',to:'VECTOR',element:{nr:t.events().length,quelle:{wer:'APP',wo:'App.tsx'}}});setPortStatus(result.status);setPortCount(t.events().length)}
  function porterHalt(){setHaltNow()}
  function porterRelease(actor:string){if(actor==='px'){releaseHalt();return}const status=porter.current!.releaseHalt(actor);setPortStatus(status);setPortCount(porter.current!.events().length)}
  const [pos, setPos] = useState(MITTE);
  const [halt, setHalt] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<Verdict>("UNKNOWN");
  const [message, setMessage] = useState("Noch kein Schritt. Mitte 41, HOME 40 — klick ein Feld an.");
  const [log, setLog] = useState<Witness[]>([
    { nr: 0, verdict: "UNKNOWN", text: "41 MITTE · HOME 40 · noch kein Schritt" },
  ]);

  const nr = log.length - 1;
  const ziel = found.length;

  function witness(v: Verdict, text: string) {
    setVerdict(v);
    setMessage(text);
    setLog((prev) => [...prev, { nr: prev.length, verdict: v, text }]);
  }

  function land(next: number, from: number) {
    setPos(next);
    const fig = FIGURES.find((f) => f.pos === next);
    if (fig && !found.includes(fig.name)) {
      const now = [...found, fig.name];
      setFound(now);
      if (now.length === 4) {
        witness("JA JA", `${from} → ${next} · ${fig.name} gefunden · 4/4 · ZIEL. HALT bleibt davon getrennt: HALT ≠ ZIEL.`);
      } else {
        witness("JA JA", `${from} → ${next} · ${fig.name} gefunden · ${now.length}/4 · ${fig.spruch}`);
      }
      return;
    }
    if (next === HOME) {
      witness("JA JA", `${from} → ${next} · HOME 40. Da ist er zuhause.`);
    } else if (next === MITTE) {
      witness("JA JA", `${from} → ${next} · MITTE 41. Das Atom sitzt wieder in der Mitte.`);
    } else if (fig) {
      witness("JA JA", `${from} → ${next} · ${fig.name} war schon Zeuge. ${fig.spruch}`);
    } else {
      witness("JA JA", `${from} → ${next} · ein Schritt, ein Zeuge.`);
    }
  }

  /* 1 Klick = 1 Schritt = 1 Zeuge. Kein Timer, kein Random. */
  function stepToward(target: number) {
    if (porter.current!.isHalted()) {
      witness("NEIN", `HALT steht bei ${pos}. Kein Schritt. HALT ≠ ZIEL — )( px löst ihn.`);
      return;
    }
    if (target === pos) {
      witness("UNKNOWN", `Schon auf ${pos}. Kein Schritt — UNKNOWN, kein FAIL.`);
      return;
    }
    const dr = rowOf(target) - rowOf(pos);
    const dc = colOf(target) - colOf(pos);
    let next: number;
    if (dc !== 0 && Math.abs(dc) >= Math.abs(dr)) {
      next = posOf(rowOf(pos), colOf(pos) + Math.sign(dc));
    } else {
      next = posOf(rowOf(pos) + Math.sign(dr), colOf(pos));
    }
    land(next, pos);
  }

  function stepDir(dr: number, dc: number) {
    if (porter.current!.isHalted()) {
      witness("NEIN", `HALT steht bei ${pos}. Kein Schritt. HALT ≠ ZIEL — )( px löst ihn.`);
      return;
    }
    const r = rowOf(pos) + dr;
    const c = colOf(pos) + dc;
    if (r < 0 || r > 8 || c < 0 || c > 8) {
      witness("UNKNOWN", `Rand des 81er-Felds bei ${pos}. UNKNOWN, kein FAIL.`);
      return;
    }
    land(posOf(r, c), pos);
  }

  function setHaltNow() {
    if (porter.current!.isHalted()) {
      witness("UNKNOWN", "HALT steht schon. Doppelt hält nicht besser — UNKNOWN.");
      return;
    }
    porter.current!.setHalt(true);
    setHalt(true);
    setPortStatus('HALT · )( px erforderlich');
    setPortCount(porter.current!.events().length);
    witness("NEIN", `HALT gesetzt bei ${pos}. Er bleibt stehen. HALT ≠ ZIEL.`);
  }

  function releaseHalt() {
    if (!porter.current!.isHalted()) {
      witness("UNKNOWN", "Kein HALT da, den )( px lösen könnte — UNKNOWN, kein FAIL.");
      return;
    }
    const status=porter.current!.releaseHalt('px');
    setHalt(false);
    setPortStatus(status);
    setPortCount(porter.current!.events().length);
    witness("JA JA", `)( px löst HALT bei ${pos}. Weiter geht's, ein Schritt pro Klick.`);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") stepDir(-1, 0);
      else if (e.key === "ArrowDown") stepDir(1, 0);
      else if (e.key === "ArrowLeft") stepDir(0, -1);
      else if (e.key === "ArrowRight") stepDir(0, 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const verdictColor =
    verdict === "JA JA" ? "var(--ja)" : verdict === "NEIN" ? "var(--halt)" : "var(--unknown)";

  const code = [
    `<schlumpf-atom`,
    `  name="schlumpf"`,
    `  feld="81"`,
    `  position="${pos}"`,
    `  mitte="41" home="40"`,
    `  halt="${halt ? "ja" : "nein"}"`,
    `  ziel="${ziel}/4"`,
    `  figuren="${FIGURES.map((f) => (found.includes(f.name) ? f.name : "··")).join(" ")}"`,
    `  zeuge="${nr}"`,
    `  sagt="${verdict.toLowerCase()}"`,
    `/>`,
  ].join("\n");

  return (
    <div
      data-safe-area-inset-root
      className="blueprint min-h-screen overflow-x-clip"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", background: "var(--bg)" }}
    >
      <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mono text-xs tracking-widest" style={{ color: "var(--muted)" }}>
              atomic.html
            </p>
            <h1 className="text-[clamp(1.7rem,6vw,2.8rem)] font-black leading-tight">
              Unser Schlumpf, als HTML
            </h1>
          </div>
          <p className="mono pb-1 text-sm" style={{ color: "var(--muted)" }}>
            1 Klick = 1 Schritt = 1 Zeuge
          </p>
        </header>

        <section aria-label="VECTOR Teleporter" className="mt-4 rounded-2xl border p-4" style={{borderColor:'var(--line)',background:'var(--surface)'}}>
          <h2 className="font-black">IM.EX.PORTER · GATE.WLOCH</h2>
          <p role="status" aria-live="polite">{portStatus} · Zeugen {portCount} · HALT ≠ ZIEL</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={sendElement} className="rounded border p-2">EIN → VECTOR → AUS</button>
            <button type="button" onClick={porterHalt} className="rounded border p-2">HALT setzen</button>
            <button type="button" onClick={()=>porterRelease('pc')} className="rounded border p-2">pc prüfen</button>
            <button type="button" onClick={()=>porterRelease('px')} className="rounded border p-2">)( px lösen</button>
          </div>
        </section>
        <main className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Das 81er-Feld */}
          <section aria-label="81er-Feld">
            <div
              className="grid grid-cols-9 gap-1 rounded-2xl border p-2 sm:gap-1.5 sm:p-3"
              style={{ background: "var(--bg-2)", borderColor: "var(--line)" }}
            >
              {Array.from({ length: 81 }, (_, i) => i + 1).map((cell) => {
                const fig = FIGURES.find((f) => f.pos === cell);
                const isPos = cell === pos;
                const isFound = fig ? found.includes(fig.name) : false;
                const label =
                  cell === MITTE ? "MITTE" : cell === HOME ? "HOME" : fig ? fig.name : "";
                return (
                  <button
                    key={cell}
                    type="button"
                    onClick={() => stepToward(cell)}
                    aria-label={`Feld ${cell}${label ? ` ${label}` : ""}${isPos ? ", hier steht der Schlumpf" : ""}`}
                    className="relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-lg border transition-transform active:scale-95"
                    style={{
                      background: isPos
                        ? "var(--surface-2)"
                        : cell === HOME
                          ? "rgba(255,210,63,0.14)"
                          : "rgba(53,167,255,0.05)",
                      borderColor: isPos
                        ? halt
                          ? "var(--halt)"
                          : "var(--ja)"
                        : cell === MITTE
                          ? "var(--primary)"
                          : "var(--line)",
                      borderWidth: isPos || cell === MITTE ? 2 : 1,
                    }}
                  >
                    <span
                      className="mono absolute left-1 top-0.5 text-[9px] leading-none sm:text-[10px]"
                      style={{ color: "var(--muted)" }}
                    >
                      {cell}
                    </span>
                    {isPos ? (
                      <SchlumpfAtom size={34} spin={nr * 40} />
                    ) : fig ? (
                      <span
                        className="mono text-[11px] font-bold sm:text-sm"
                        style={{ color: isFound ? "var(--ja)" : "var(--primary)" }}
                      >
                        {fig.name}
                        {isFound ? " ✓" : ""}
                      </span>
                    ) : label ? (
                      <span
                        className="mono text-[8px] font-bold tracking-wide sm:text-[10px]"
                        style={{ color: cell === HOME ? "var(--ja)" : "var(--primary)" }}
                      >
                        {label}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Steuerung */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1" aria-label="Schritt mit Pfeilen">
                <button type="button" aria-label="Schritt nach links" onClick={() => stepDir(0, -1)} className="rounded-lg border p-2.5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                  <ArrowLeft size={18} />
                </button>
                <button type="button" aria-label="Schritt nach oben" onClick={() => stepDir(-1, 0)} className="rounded-lg border p-2.5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                  <ArrowUp size={18} />
                </button>
                <button type="button" aria-label="Schritt nach unten" onClick={() => stepDir(1, 0)} className="rounded-lg border p-2.5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                  <ArrowDown size={18} />
                </button>
                <button type="button" aria-label="Schritt nach rechts" onClick={() => stepDir(0, 1)} className="rounded-lg border p-2.5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                  <ArrowRight size={18} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => stepToward(HOME)}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-bold"
                style={{ borderColor: "var(--ja)", color: "var(--ja)", background: "rgba(255,210,63,0.08)" }}
              >
                <Home size={16} /> Schritt HOME 40
              </button>
              <button
                type="button"
                onClick={setHaltNow}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-bold"
                style={{ borderColor: "var(--halt)", color: "var(--halt)", background: "rgba(255,90,78,0.08)" }}
              >
                <OctagonPause size={16} /> HALT setzen
              </button>
              <button
                type="button"
                onClick={releaseHalt}
                className="mono rounded-lg px-3 py-2.5 text-sm font-bold"
                style={{ background: "var(--primary)", color: "#04122e" }}
              >
                {" )( px löst HALT"}
              </button>
            </div>
            <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
              Klick ein Feld an — er geht genau einen Schritt in diese Richtung. Ziel ist 4/4:
              pc, pz, pq und px finden. ADD nie DELETE, UNKNOWN nie FAIL.
            </p>
          </section>

          {/* Report + HTML + Zeugen */}
          <section className="flex min-w-0 flex-col gap-5" aria-label="Report">
            <div
              className="flex items-center gap-4 rounded-2xl border p-4"
              style={{ background: "var(--surface)", borderColor: halt ? "var(--halt)" : "var(--line)" }}
            >
              <SchlumpfAtom size={104} spin={nr * 40} />
              <div className="min-w-0">
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  Der Schlumpf reportet:
                </p>
                <p
                  className="text-[clamp(1.8rem,7vw,2.6rem)] font-black leading-none"
                  style={{ color: verdictColor }}
                  aria-live="polite"
                >
                  {verdict}
                </p>
                <p className="mt-2 text-sm leading-snug [overflow-wrap:anywhere]">{message}</p>
                <p className="mono mt-2 text-xs" style={{ color: "var(--muted)" }}>
                  Position {pos} · ZIEL {ziel}/4 · Zeuge Nr. {nr}
                  {halt ? " · HALT steht" : ""}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border p-4" style={{ background: "#04122e", borderColor: "var(--line)" }}>
              <p className="mono mb-2 flex items-center gap-1.5 text-xs tracking-widest" style={{ color: "var(--muted)" }}>
                <Sparkles size={14} /> ER, HTML-ISIERT — LIVE
              </p>
              <pre className="mono whitespace-pre-wrap text-[13px] leading-relaxed [overflow-wrap:anywhere]" style={{ color: "#9fdcff" }}>
                {code}
              </pre>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {FIGURES.map((f) => {
                const isFound = found.includes(f.name);
                return (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => stepToward(f.pos)}
                    className="rounded-xl border px-3 py-2.5 text-left active:scale-[0.98]"
                    style={{
                      borderColor: isFound ? "var(--ja)" : "var(--line)",
                      background: "var(--surface)",
                    }}
                  >
                    <span className="mono text-base font-black" style={{ color: isFound ? "var(--ja)" : "var(--primary)" }}>
                      {f.name}
                      {isFound ? " ✓" : ""}
                    </span>
                    <span className="block text-xs" style={{ color: "var(--muted)" }}>
                      {f.funktion} · Feld {f.pos} · 1 Schritt →
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border p-4" style={{ background: "var(--bg-2)", borderColor: "var(--line)" }}>
              <h2 className="text-base font-black">Zeugen — ADD nie DELETE</h2>
              <ol className="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {[...log].reverse().map((w) => (
                  <li key={w.nr} className="flex gap-2 text-sm leading-snug">
                    <span className="mono shrink-0 text-xs pt-0.5" style={{ color: "var(--muted)" }}>
                      #{w.nr}
                    </span>
                    <span
                      className="mono shrink-0 text-xs font-bold pt-0.5"
                      style={{
                        color:
                          w.verdict === "JA JA"
                            ? "var(--ja)"
                            : w.verdict === "NEIN"
                              ? "var(--halt)"
                              : "var(--unknown)",
                      }}
                    >
                      {w.verdict}
                    </span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">{w.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
