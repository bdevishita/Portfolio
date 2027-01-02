import type { CSSProperties, ReactNode } from "react";
import { StepStrip } from "./Diagrams";

/* Visuals for the 52 week saving challenge page. Styles are the .s52 rules in lab.css. */

const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
const WEEKS = Array.from({ length: 52 }, (_, i) => i + 1);

export function SavingsMath() {
    return (
        <figure className="s52 s52-math">
            <div className="s52-bars" role="img" aria-label="The weekly deposit rises in equal steps from week 1 to week 52">
                {WEEKS.map((w) => (
                    <i key={w} style={{ height: `${(w / 52) * 100}%` }} />
                ))}
            </div>
            <div className="s52-axis">
                <span>Week 1 = 1 × n</span>
                <span>Week 26 = 26 × n</span>
                <span>Week 52 = 52 × n</span>
            </div>
            <figcaption>Total for the year = n × (1 + 2 + … + 52) = n × 1,378</figcaption>
            <div className="s52-cards">
                {[10, 50, 100].map((n) => (
                    <div key={n}>
                        <span>Week 1 of {rupees(n)}</span>
                        <b>{rupees(n * 1378)}</b>
                        <small>last week {rupees(n * 52)}</small>
                    </div>
                ))}
            </div>
        </figure>
    );
}

export function GoalTypes() {
    return (
        <div className="s52 s52-two">
            <figure>
                <div className="s52-stairs" aria-hidden="true">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <i key={s} style={{ height: `${s * 12.5}%` }} />
                    ))}
                </div>
                <figcaption>
                    <b>Step Up</b>
                    You choose the week 1 amount. Each week asks for one step more, on a set day.
                </figcaption>
            </figure>
            <figure>
                <div className="s52-grid" aria-hidden="true">
                    {Array.from({ length: 100 }, (_, i) => (
                        <i key={i} className={(i * 37) % 100 < 34 ? "on" : undefined} />
                    ))}
                </div>
                <figcaption>
                    <b>Money Bank</b>
                    You choose the total for the year. It is split into 100 boxes of different sizes, filled in any order.
                </figcaption>
            </figure>
        </div>
    );
}

const icon = (children: ReactNode) => (
    <svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">
        {children}
    </svg>
);
const e = (s: string) => ({ ["--e" as string]: s }) as CSSProperties;

export function SavingsFlow() {
    return (
        <StepStrip
            label="From first visit to saving with a partner"
            steps={[
                {
                    title: "Pick a goal",
                    text: "Step Up or Money Bank, then an amount. No account needed.",
                    icon: icon(
                        <>
                            <rect className="ln b draw" pathLength={1} x="10" y="26" width="46" height="28" rx="14" />
                            <rect className="ln draw" pathLength={1} x="64" y="26" width="46" height="28" rx="14" style={e("0.2s")} />
                        </>,
                    ),
                },
                {
                    title: "Save and tick",
                    text: "Put the money aside, then tick that week or box.",
                    icon: icon(
                        <>
                            <rect className="ln draw" pathLength={1} x="14" y="22" width="92" height="36" rx="10" />
                            <circle className="ln b draw" pathLength={1} cx="88" cy="40" r="10" style={e("0.3s")} />
                            <path className="ln b draw" pathLength={1} d="M83 40 L87 44 L94 36" style={e("0.6s")} />
                            <path className="ln draw" pathLength={1} d="M26 34 H62 M26 46 H50" style={e("0.3s")} />
                        </>,
                    ),
                },
                {
                    title: "Keep it",
                    text: "Sign up to keep the record online and use it on another device.",
                    icon: icon(
                        <>
                            <rect className="ln draw" pathLength={1} x="36" y="34" width="48" height="36" rx="8" />
                            <path className="ln b draw" pathLength={1} d="M46 34 V24 C46 6 74 6 74 24 V34" style={e("0.3s")} />
                            <circle className="ln draw" pathLength={1} cx="60" cy="52" r="5" style={e("0.5s")} />
                        </>,
                    ),
                },
                {
                    title: "Add a partner",
                    text: "Share a 6 digit code, approve, then cheer or nudge each other.",
                    icon: icon(
                        <>
                            <circle className="ln draw" pathLength={1} cx="44" cy="40" r="22" />
                            <circle className="ln b draw" pathLength={1} cx="76" cy="40" r="22" style={e("0.3s")} />
                        </>,
                    ),
                },
            ]}
        />
    );
}

const SCREENS = [
    { file: "goal", title: "Goal first", text: "One question before anything else." },
    { file: "table", title: "Table", text: "Grouped by month, with the next week marked." },
    { file: "random", title: "Randomise", text: "Only the front card moves." },
    { file: "request", title: "Approve", text: "Nothing is shared until both say yes." },
    { file: "partner", title: "Partner", text: "Two goals side by side, with a ready nudge." },
    { file: "reminder", title: "Reminder", text: "Your partner's message, right on top." },
];

export function Screens() {
    return (
        <div className="s52 s52-screens">
            {SCREENS.map((s) => (
                <figure key={s.file}>
                    <img src={`/labs-savings/${s.file}.webp`} alt={`${s.title} screen of the savings challenge on a phone`} width={585} height={1170} loading="lazy" />
                    <figcaption>
                        <b>{s.title}</b>
                        {s.text}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}

export function PartnerLink() {
    const person = (name: string, pct: number, note: string, miss = false) => (
        <div className="s52-person">
            <b>{name}</b>
            <span className="s52-meter">
                <i style={{ width: `${pct}%` }} />
            </span>
            <small className={miss ? "miss" : undefined}>{note}</small>
        </div>
    );
    return (
        <figure className="s52 s52-partner">
            {person("You", 62, "On track")}
            <div className="s52-between">
                <span className="s52-code">4 8 2 0 1 7</span>
                <span aria-hidden="true">⇄</span>
                <small>share a code, approve, nudge</small>
            </div>
            {person("Partner", 38, "Not saved this week", true)}
            <figcaption>Each person keeps their own goal. It is not a shared pot.</figcaption>
        </figure>
    );
}

const MOODS: { name: string; when: string; eyes: ReactNode; mouth: ReactNode }[] = [
    { name: "Calm", when: "Waiting for you", eyes: null, mouth: <path d="M50 72 Q60 80 70 72" /> },
    { name: "Thinking", when: "While you choose", eyes: null, mouth: <path d="M52 76 H68" /> },
    { name: "Amazed", when: "When you save", eyes: null, mouth: <circle className="fill" cx="60" cy="76" r="8" /> },
    { name: "Not peeking", when: "While you type a password", eyes: <path d="M36 52 Q45 60 54 52 M66 52 Q75 60 84 52" />, mouth: <path d="M50 72 Q60 80 70 72" /> },
];

export function Penny() {
    return (
        <div className="s52 s52-moods">
            {MOODS.map((m) => (
                <figure key={m.name}>
                    <svg viewBox="0 0 120 130" aria-hidden="true">
                        <circle className="body" cx="60" cy="60" r="52" />
                        <rect className="foot" x="34" y="104" width="22" height="16" rx="8" />
                        <rect className="foot" x="64" y="104" width="22" height="16" rx="8" />
                        {m.eyes ? (
                            <g className="line">{m.eyes}</g>
                        ) : (
                            [45, 75].map((x) => (
                                <g key={x}>
                                    <circle className="white" cx={x} cy="50" r="12" />
                                    <circle className="fill" cx={m.name === "Thinking" ? x + 4 : x} cy={m.name === "Thinking" ? 45 : 52} r="6.5" />
                                </g>
                            ))
                        )}
                        <g className="line">{m.mouth}</g>
                    </svg>
                    <figcaption>
                        <b>{m.name}</b>
                        {m.when}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}

const DECISIONS = [
    { before: "Open straight into the card stack", after: "Ask for the goal first", why: "Every amount on the screen depends on it." },
    { before: "A yearly goal split into weeks", after: "A money bank of 100 boxes", why: "A yearly target does not need a weekly order." },
    { before: "An “I paid this” button", after: "Tick the row itself", why: "One tap, in the place you are already looking." },
    { before: "Sign in before anything", after: "Skip, and sign in to save or share", why: "People can try it before giving a name." },
    { before: "A chat buddy on every screen", after: "No chat buddy on phones", why: "It took up room and did not earn it." },
    { before: "A long reminders panel", after: "Next day, time, one button", why: "Less to read before acting." },
];

export function Decisions() {
    return (
        <ol className="s52 s52-decisions">
            {DECISIONS.map((d) => (
                <li key={d.after}>
                    <s>{d.before}</s>
                    <b>{d.after}</b>
                    <p>{d.why}</p>
                </li>
            ))}
        </ol>
    );
}
