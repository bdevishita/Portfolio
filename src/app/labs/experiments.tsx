import type { ReactNode } from "react";
import { DailyLoop, TopicFlow } from "./Diagrams";
import { Decisions, GoalTypes, PartnerLink, Penny, SavingsFlow, SavingsMath, Screens } from "./SavingsDiagrams";

export type Section = {
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
    /** A line diagram shown full width under the text */
    visual?: ReactNode;
};

export type Experiment = {
    /** URL segment: /labs/<slug> */
    slug: string;
    title: string;
    /** Short line shown under the card and in page metadata */
    meta: string;
    /** One-sentence pitch shown under the title on the project page */
    tagline: string;
    /** Where the working app lives. A path starting with "/" opens on this site in the same tab */
    liveUrl: string;
    liveLabel: string;
    facts: { label: string; value: string }[];
    sections: Section[];
    /** A `.media` block (see lab.css), used on the card and the project page */
    visual: ReactNode;
};

const BRIEFS = ["A bank for night owls", "A recipe app for one", "A library for lost things", "A bank for night owls"];

function DailyBriefVisual() {
    return (
        <div className="media m-brief" aria-hidden="true">
            <div className="dg">
                {Array.from({ length: 100 }, (_, i) => (
                    <i key={i} style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }} />
                ))}
            </div>
            <div className="pill">
                <div className="pill-slide">
                    <div>
                        {BRIEFS.map((brief, i) => (
                            <span key={i}>{brief}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function PresenceVisual() {
    return (
        <div className="media m-presence" aria-hidden="true">
            <div className="pr-tap">
                <span className="pr-ring" />
                <span className="pr-ring" />
                <span className="pr-ring" />
                <div className="pr-link">presence/ishitadev</div>
            </div>
            <div className="pr-chips">
                <span>Designer</span>
                <span>Cekura</span>
                <span>Speaker</span>
            </div>
        </div>
    );
}

function CrankyCrabVisual() {
    return (
        <div className="media m-crab" aria-hidden="true">
            <img className="crab-bg" src="/cranky-crab/img/s1l.webp" alt="" loading="lazy" />
            <img className="crab-cover" src="/cranky-crab/img/cover.webp" alt="" loading="lazy" />
        </div>
    );
}

function SavingsVisual() {
    return (
        <div className="media m-save" aria-hidden="true">
            <div className="sv-stack">
                {[12, 27, 38, 52].map((week) => (
                    <div className="sv-card" key={week}>
                        <span>Week {week}</span>
                        <b>₹{(week * 100).toLocaleString("en-IN")}</b>
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * To add an experiment, append an entry here. It appears on /labs automatically
 * and gets its own page at /labs/<slug>.
 */
export const EXPERIMENTS: Experiment[] = [
    {
        slug: "daily-brief",
        title: "Daily Brief",
        meta: "Topic generator + 100 Days of AI · 2026",
        tagline: "A random design brief whenever you need one, and a 100-day challenge to build something from each.",
        liveUrl: "/labs/daily-brief/live/",
        liveLabel: "Open the live app",
        facts: [
            { label: "Year", value: "2026" },
            { label: "Type", value: "Tool + daily challenge" },
            { label: "Built with", value: "Claude, Figma, React, Vite, Vercel" },
            { label: "Status", value: "In progress" },
        ],
        sections: [
            {
                heading: "What it is",
                paragraphs: [
                    "Daily Brief started as the Design Topic Generator, a small tool that hands you a random design topic when you want to practise and have nothing to work on.",
                    "The 100 Days of AI mode turns that into a daily habit: one challenge a day, for 100 days.",
                ],
            },
            {
                heading: "How the topic generator works",
                bullets: [
                    "Draw a topic from a shuffled deck of 615. A topic does not come back until you have been through the whole deck.",
                    "Every topic has a number, from #1 to #615, shown above it.",
                    "Set a timer for your research, from 1 to 600 minutes (30 by default). Start, pause, resume or reset it, and the clock pulses when time is up.",
                    "To revisit a topic, type its number under Go to # and press Open. Copy topic saves it with its number.",
                    "The colours change with every draw.",
                ],
                visual: <TopicFlow />,
            },
            {
                heading: "How the 100 Days mode works",
                bullets: [
                    "Each day offers three project challenges. You pick the one you want to build.",
                    "There are 108 challenges across nine areas of life and three difficulty levels. The ideas come from real problems people face.",
                    "Every challenge has the problem, key topics to cover and hints to get started.",
                    "A GitHub-style streak and a full 100-day grid track your progress.",
                    "Challenges you have started stay in an In progress section, so nothing gets lost.",
                ],
                visual: <DailyLoop />,
            },
            {
                heading: "Why I built it",
                paragraphs: [
                    "I wanted to build something every day and learn AI by making things, not only reading about them. A small daily challenge keeps me consistent.",
                    "The topic generator comes from the same habit: a prompt and a timer, so there is always something to start on.",
                ],
            },
        ],
        visual: <DailyBriefVisual />,
    },
    {
        slug: "presence",
        title: "Presence",
        meta: "Link-first networking profile · 2026",
        tagline: "One link, tapped from an NFC tag, that shows the right version of me to each person I meet and lets them share their details back.",
        liveUrl: "https://presence-wine-beta.vercel.app/ishitadev",
        liveLabel: "Open my Presence page",
        facts: [
            { label: "Year", value: "2026" },
            { label: "Type", value: "Web app" },
            { label: "Built with", value: "Claude, Next.js, Supabase, Vercel" },
            { label: "Status", value: "Prototype" },
        ],
        sections: [
            {
                heading: "What it is",
                paragraphs: [
                    "Presence is a link that stands in for a business card. Tap an NFC tag or scan a code and a page opens on the other person's phone. They do not need an app.",
                    "From that page they can save my contact, connect on LinkedIn, and send their own details back to me.",
                ],
            },
            {
                heading: "The problem",
                paragraphs: [
                    "At events I meet people and then forget to follow up. A business card gives them my details, but it gives me nothing of theirs.",
                    "Presence turns the exchange around. Whoever opens my link can share their name and LinkedIn or email in a few seconds, so I leave the conversation with their details already saved.",
                ],
            },
            {
                heading: "How it works",
                bullets: [
                    "Personas. I keep different versions of myself, such as designer, Cekura or speaker. Each has its own headline, story, links and its own link to share.",
                    "I choose what is shared. Each persona decides whether email, phone and LinkedIn go into the contact card.",
                    "Share yours back. The visitor sends their details to a private People list in my dashboard.",
                    "Follow-up. Each person gets a prepared LinkedIn message that mentions where we met. I read it, change it and send it myself. Presence never sends messages for me.",
                    "Login is by email link. There are no passwords to remember.",
                ],
            },
            {
                heading: "Why I built it",
                paragraphs: [
                    "I wanted to see how far a designer with no coding background could take a real product with Claude: from a sketch to accounts, a database and a live site.",
                    "I started from the moment of meeting someone, and designed the rest around making that moment easy.",
                ],
            },
        ],
        visual: <PresenceVisual />,
    },
    {
        slug: "cranky-crab",
        title: "Cranky Crab's Happy Day",
        meta: "Children's picture book · client project · 2026",
        tagline: "A picture book about a grumpy crab who finds out that a little friendship makes a very big difference, shown as a book you can open and read.",
        liveUrl: "/labs/cranky-crab/read",
        liveLabel: "Open the book",
        facts: [
            { label: "Year", value: "2026" },
            { label: "Type", value: "Client project, picture book" },
            { label: "Format", value: "Square pages, read as two-page spreads" },
            { label: "Status", value: "Delivered" },
        ],
        sections: [
            {
                heading: "What it is",
                paragraphs: [
                    "Cranky Crab's Happy Day is a short children's picture book. A lonely crab frowns at everything in the sea, until he meets another crab and finds out that crabs can be happy too.",
                    "The book here is built from the finished page art: a cover, seven two-page spreads and a back cover.",
                ],
            },
            {
                heading: "How the book reads",
                bullets: [
                    "Each wide frame is two pages, one left and one right, so the page turn follows the spine of a real book.",
                    "Click or tap the right page to go forward and the left page to go back. Drag sideways, press the arrow keys, or use the buttons.",
                    "The pages turn around a spine, like a real book.",
                    "Words are set in big, rounded type with sound words in yellow (Grump! Whoosh! Clomp!), so a parent can read them out loud.",
                ],
            },
            {
                heading: "The story in short",
                paragraphs: [
                    "Cranky Crab is grumpy about the noisy clownfish and even the dancing seaweed. One day he decides he cannot be cranky any more and walks across the ridge to explore. On the other side another crab waves hello, and the two play together all day.",
                ],
            },
        ],
        visual: <CrankyCrabVisual />,
    },
    {
        slug: "savings-challenge",
        title: "52 Week Saving Challenge",
        meta: "Gamified savings tracker · 2026",
        tagline: "Pick a goal, save a little at a time, tick it off, and keep a partner by your side.",
        liveUrl: "/labs/savings-challenge/live",
        liveLabel: "Start saving",
        facts: [
            { label: "Year", value: "2026" },
            { label: "Type", value: "Web app" },
            { label: "Built with", value: "Claude, HTML, Next.js, Vercel Blob" },
            { label: "Status", value: "Live" },
        ],
        sections: [
            {
                heading: "The idea",
                paragraphs: [
                    "The 52 week challenge is going round social media. Pick a small amount, n. Save n in week 1, twice n in week 2, and keep stepping up until week 52.",
                    "It starts easy and adds up to far more than it feels like. This version does the counting for you.",
                ],
                visual: <SavingsMath />,
            },
            {
                heading: "Two ways to save",
                paragraphs: ["Not everyone plans by the week, so the first screen asks which kind of goal you have."],
                visual: <GoalTypes />,
            },
            {
                heading: "How it works",
                paragraphs: ["You can try the whole tracker without an account. An account is only needed to keep your record online or to save with a partner."],
                visual: <SavingsFlow />,
            },
            {
                heading: "The screens",
                paragraphs: ["Designed for phones first, then opened up for the web."],
                visual: <Screens />,
            },
            {
                heading: "Saving with a partner",
                bullets: [
                    "Share a 6 digit code. Your partner approves the request, and only then do you see each other.",
                    "See what your partner has saved and their history.",
                    "If they have missed a week, remind them in the app or on WhatsApp.",
                ],
                visual: <PartnerLink />,
            },
            {
                heading: "Meet Penny",
                paragraphs: [
                    "Penny is the savings buddy. Its eyes follow the pointer and it reacts to what you do, and stays quiet otherwise. On larger screens you can tap it to chat.",
                ],
                visual: <Penny />,
            },
            {
                heading: "What changed along the way",
                paragraphs: ["The first ideas were simplified as the design was tried out."],
                visual: <Decisions />,
            },
            {
                heading: "Small things that help",
                bullets: [
                    "Weekly reminders that go into your own calendar.",
                    "Export your record as a sheet or an offline copy.",
                    "Reset a forgotten password with a code, without losing your record.",
                ],
            },
        ],
        visual: <SavingsVisual />,
    },
];

export function getExperiment(slug: string) {
    return EXPERIMENTS.find((e) => e.slug === slug);
}
