import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { read, write, remove } from "./store";
import { mailOn, sendCode } from "./mail";

// Accounts, progress and partner codes for the 52 week savings challenge (/labs/savings/live/)
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type User = {
    name: string;
    salt: string;
    hash: string;
    /** hash of the one-time code that resets a forgotten password */
    rhash?: string;
    /** where reset codes are sent */
    email?: string;
    otp?: { hash: string; exp: number; sent: number; tries: number };
    tokens: string[];
    code: string;
    state: unknown;
    summary: unknown;
    partner: string | null;
    fails: number;
    lockUntil: number;
};

const sha = (t: string) => createHash("sha256").update(t).digest("hex");
const userKey = (id: string) => `users/${id}.json`;
const reply = (body: object, status = 200) =>
    NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status = 400) => reply({ error }, status);

/** At most `max` tries per hour from one address */
async function limited(req: NextRequest, what: string, max: number) {
    const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
    const key = `rate/${what}-${sha(ip)}.json`;
    const now = Date.now();
    let hit = await read<{ n: number; reset: number }>(key);
    if (!hit || hit.reset < now) hit = { n: 0, reset: now + 3600_000 };
    hit.n += 1;
    await write(key, hit);
    return hit.n > max;
}

async function newCode(id: string) {
    for (let i = 0; i < 8; i++) {
        const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
        if (await write(`codes/${code}.json`, { id }, false)) return code;
    }
    throw new Error("no free code");
}

// no look-alike letters, so it can be copied by hand
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");

function newRecovery(user: User) {
    const raw = Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
    user.rhash = sha(raw);
    return raw.match(/.{4}/g)!.join("-");
}

const emailOf = (value: unknown) => {
    const email = String(value || "").trim().toLowerCase();
    return email.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : "";
};

function session(id: string, user: User) {
    const token = `${id}.${randomBytes(24).toString("hex")}`;
    user.tokens = [sha(token), ...user.tokens].slice(0, 5);
    return token;
}

// Partners see each other only when both have chosen each other.
// requests/{id}.json lists the people waiting for {id} to approve them.
const requestKey = (id: string) => `requests/${id}.json`;
const asking = async (id: string) => (await read<string[]>(requestKey(id))) || [];

async function ask(from: string, to: string) {
    const list = await asking(to);
    if (!list.includes(from)) await write(requestKey(to), [from, ...list].slice(0, 5));
}

async function answered(from: string, to: string) {
    const list = await asking(to);
    if (list.includes(from)) await write(requestKey(to), list.filter((x) => x !== from));
}

/** Stops `other` from pointing at `id`, if they do */
async function drop(other: string, id: string) {
    const them = await read<User>(userKey(other));
    if (them?.partner !== id) return;
    them.partner = null;
    await write(userKey(other), them);
}

async function view(id: string, user: User) {
    const friend = user.partner ? await read<User>(userKey(user.partner)) : null;
    const mutual = friend?.partner === id;
    if (friend && !mutual) await ask(id, user.partner!);
    const requests: { from: string; name: string }[] = [];
    for (const from of await asking(id)) {
        if (from === user.partner) continue;
        const them = await read<User>(userKey(from));
        if (them?.partner === id) requests.push({ from, name: them.name });
    }
    const nudge = await read<{ from: string; at: number; text?: string }>(`nudges/${id}.json`);
    return {
        name: user.name,
        code: user.code,
        state: user.state,
        partner: friend && mutual ? { name: friend.name, summary: friend.summary } : null,
        pending: friend && !mutual ? friend.name : null,
        requests,
        nudge,
    };
}

export async function POST(req: NextRequest) {
    let body: Record<string, any>;
    try {
        const text = await req.text();
        if (text.length > 40_000) return fail("That's too much data.", 413);
        body = JSON.parse(text);
    } catch {
        return fail("Bad request.");
    }

    try {
        const action = String(body.action || "");

        if (action === "config") return reply({ mail: mailOn() });

        if (action === "forgot") {
            if (!mailOn()) return fail("Email reset is not set up. Use your recovery code.");
            if (await limited(req, "forgot", 5)) return fail("Too many tries. Try again in an hour.", 429);
            const id = sha(String(body.name || "").trim().slice(0, 16).toLowerCase());
            const found = await read<User>(userKey(id));
            // the answer is the same either way, so it gives nothing away
            if (found?.email && (!found.otp || Date.now() - found.otp.sent > 60_000)) {
                const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
                found.otp = { hash: sha(code + found.salt), exp: Date.now() + 10 * 60_000, sent: Date.now(), tries: 0 };
                await write(userKey(id), found);
                await sendCode(found.email, code).catch((error) => console.error("savings mail", error));
            }
            return reply({ ok: true });
        }

        if (action === "signup" || action === "login") {
            const name = String(body.name || "").trim().slice(0, 16);
            const password = String(body.password || "");
            if (name.length < 2) return fail("Use a name with at least 2 letters.");
            if (password.length < 6 || password.length > 100) return fail("Use a password with at least 6 characters.");
            const id = sha(name.toLowerCase());
            const found = await read<User>(userKey(id));

            if (action === "signup") {
                if (found) return fail("That name is taken. Try another, or sign in.", 409);
                const email = mailOn() ? emailOf(body.email) : "";
                if (mailOn() && !email) return fail("Enter your email, so you can reset your password.");
                if (await limited(req, "signup", 10)) return fail("Too many new accounts. Try again in an hour.", 429);
                const salt = randomBytes(16).toString("hex");
                const user: User = {
                    name,
                    salt,
                    hash: scryptSync(password, salt, 32).toString("hex"),
                    tokens: [],
                    code: await newCode(id),
                    state: null,
                    summary: null,
                    partner: null,
                    fails: 0,
                    lockUntil: 0,
                };
                const token = session(id, user);
                if (email) user.email = email;
                const recovery = email ? undefined : newRecovery(user);
                if (!(await write(userKey(id), user, false))) return fail("That name is taken.", 409);
                return reply({ token, id, recovery, ...(await view(id, user)) });
            }

            if (await limited(req, "login", 30)) return fail("Too many tries. Try again in an hour.", 429);
            if (!found) return fail("Name or password is wrong.", 401);
            if (found.lockUntil > Date.now()) return fail("Too many tries. Wait 15 minutes.", 429);
            const ok = timingSafeEqual(scryptSync(password, found.salt, 32), Buffer.from(found.hash, "hex"));
            if (!ok) {
                found.fails += 1;
                if (found.fails >= 5) {
                    found.fails = 0;
                    found.lockUntil = Date.now() + 15 * 60_000;
                }
                await write(userKey(id), found);
                return fail("Name or password is wrong.", 401);
            }
            found.fails = 0;
            const token = session(id, found);
            // accounts made before recovery codes get one at their next sign in
            const recovery = found.rhash || mailOn() ? undefined : newRecovery(found);
            await write(userKey(id), found);
            return reply({ token, id, recovery, needsEmail: mailOn() && !found.email, ...(await view(id, found)) });
        }

        if (action === "reset") {
            const name = String(body.name || "").trim().slice(0, 16);
            const password = String(body.password || "");
            if (password.length < 6 || password.length > 100) return fail("Use a password with at least 6 characters.");
            if (await limited(req, "reset", 10)) return fail("Too many tries. Try again in an hour.", 429);
            const id = sha(name.toLowerCase());
            const found = await read<User>(userKey(id));
            const given = plain(String(body.recovery || ""));
            if (/^\d{6}$/.test(given)) {
                // a code from the email: ten minutes, five tries
                const otp = found?.otp;
                if (!found || !otp || otp.exp < Date.now() || otp.tries >= 5)
                    return fail("That code is wrong or has expired. Ask for a new one.", 401);
                if (otp.hash !== sha(given + found.salt)) {
                    otp.tries += 1;
                    await write(userKey(id), found);
                    return fail("That code is wrong or has expired. Ask for a new one.", 401);
                }
            } else if (!found || !found.rhash || found.rhash !== sha(given)) {
                return fail("Name or recovery code is wrong.", 401);
            }
            delete found.otp;
            found.salt = randomBytes(16).toString("hex");
            found.hash = scryptSync(password, found.salt, 32).toString("hex");
            found.fails = 0;
            found.lockUntil = 0;
            found.tokens = []; // signs out every device
            const token = session(id, found);
            // a recovery code works once; accounts with email don't need one
            if (found.email) delete found.rhash;
            const recovery = found.email ? undefined : newRecovery(found);
            await write(userKey(id), found);
            return reply({ token, id, recovery, ...(await view(id, found)) });
        }

        // everything below needs a signed-in user
        const token = String(body.token || "");
        const id = token.split(".")[0];
        if (!/^[a-f0-9]{64}$/.test(id)) return fail("Please sign in again.", 401);
        const user = await read<User>(userKey(id));
        if (!user || !user.tokens.includes(sha(token))) return fail("Please sign in again.", 401);

        if (action === "email") {
            const email = emailOf(body.email);
            if (!email) return fail("That email doesn't look right.");
            if (await limited(req, "email", 10)) return fail("Too many tries. Try again in an hour.", 429);
            const password = String(body.password || "").slice(0, 100);
            if (!timingSafeEqual(scryptSync(password, user.salt, 32), Buffer.from(user.hash, "hex")))
                return fail("Please sign in again.", 401);
            user.email = email;
            await write(userKey(id), user);
            return reply({ ok: true });
        }

        if (action === "load") return reply(await view(id, user));

        if (action === "save") {
            user.state = body.state ?? null;
            user.summary = body.summary ?? null;
            await write(userKey(id), user);
            return reply({ ok: true });
        }

        if (action === "link") {
            const code = String(body.code || "");
            if (!/^\d{6}$/.test(code)) return fail("A partner code has 6 digits.");
            if (await limited(req, "link", 10)) return fail("Too many tries. Try again in an hour.", 429);
            const hit = await read<{ id: string }>(`codes/${code}.json`);
            if (!hit) return fail("No one has that code. Check it and try again.", 404);
            if (hit.id === id) return fail("That's your own code. Enter your partner's.");
            if (user.partner && user.partner !== hit.id) {
                await drop(user.partner, id);
                await answered(id, user.partner);
            }
            user.partner = hit.id;
            await write(userKey(id), user);
            // adding someone who already added you counts as approving them
            await answered(hit.id, id);
            return reply(await view(id, user));
        }

        if (action === "approve" || action === "decline") {
            const from = String(body.from || "");
            if (!(await asking(id)).includes(from)) return fail("That request is no longer there.", 404);
            if (action === "decline") {
                await drop(from, id);
                await answered(from, id);
                return reply(await view(id, user));
            }
            const them = await read<User>(userKey(from));
            if (them?.partner !== id) {
                await answered(from, id);
                return fail("That request is no longer there.", 404);
            }
            if (user.partner && user.partner !== from) {
                await drop(user.partner, id);
                await answered(id, user.partner);
            }
            user.partner = from;
            await write(userKey(id), user);
            await answered(from, id);
            return reply(await view(id, user));
        }

        if (action === "unlink") {
            if (user.partner) {
                await drop(user.partner, id);
                await answered(id, user.partner);
            }
            user.partner = null;
            await write(userKey(id), user);
            return reply(await view(id, user));
        }

        if (action === "newcode") {
            const old = user.code;
            user.code = await newCode(id);
            await write(userKey(id), user);
            await remove(`codes/${old}.json`);
            return reply(await view(id, user));
        }

        if (action === "nudge") {
            if (!user.partner || (await read<User>(userKey(user.partner)))?.partner !== id)
                return fail("Your partner needs to approve you first.");
            const text = String(body.text || "").trim().slice(0, 240);
            await write(`nudges/${user.partner}.json`, { from: user.name, at: Date.now(), text });
            return reply({ ok: true });
        }

        if (action === "seen") {
            await remove(`nudges/${id}.json`);
            return reply({ ok: true });
        }

        if (action === "logout") {
            user.tokens = user.tokens.filter((t) => t !== sha(token));
            await write(userKey(id), user);
            return reply({ ok: true });
        }

        return fail("Unknown action.");
    } catch (error) {
        console.error("savings api", error);
        return fail("Something went wrong on our side. Try again.", 500);
    }
}
