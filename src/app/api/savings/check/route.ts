import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { POST } from "../route";
import { remove } from "../store";

// Temporary preview-only storage check. Never merged.
export const dynamic = "force-dynamic";

export async function GET() {
    if (process.env.VERCEL_ENV !== "preview") return new NextResponse(null, { status: 404 });
    const call = async (body: object) => {
        const res = await POST(new NextRequest("http://check/api/savings", { method: "POST", body: JSON.stringify(body), headers: { "x-real-ip": "check" } }));
        return { status: res.status, body: await res.json() };
    };
    const tag = randomBytes(3).toString("hex");
    const names = [`chk-a-${tag}`, `chk-b-${tag}`];
    const out: Record<string, unknown> = {};
    const users: any[] = [];
    try {
        for (const name of names) users.push((await call({ action: "signup", name, password: "secret123" })).body);
        const [a, b] = users;
        out.signup = !!a.token && !!b.token && /^\d{6}$/.test(a.code);
        out.duplicate = (await call({ action: "signup", name: names[0], password: "secret123" })).status;
        out.save = (await call({ action: "save", token: a.token, state: { t: 1 }, summary: { c: 1 } })).body.ok;
        out.save2 = (await call({ action: "save", token: a.token, state: { t: 2 }, summary: { c: 2 } })).body.ok;
        out.freshRead = (await call({ action: "load", token: a.token })).body.state?.t;
        out.partner = (await call({ action: "link", token: b.token, code: a.code })).body.partner?.summary?.c;
        out.nudge = (await call({ action: "nudge", token: b.token })).body.ok;
        out.nudged = !!(await call({ action: "load", token: a.token })).body.nudge;
        out.login = (await call({ action: "login", name: names[0], password: "secret123" })).status;
    } catch (error) {
        out.error = String(error);
    }
    const sha = (t: string) => createHash("sha256").update(t).digest("hex");
    for (const u of users) {
        if (!u?.id) continue;
        await remove(`users/${u.id}.json`);
        await remove(`codes/${u.code}.json`);
        await remove(`nudges/${u.id}.json`);
    }
    for (const w of ["signup", "login", "link"]) await remove(`rate/${w}-${sha("check")}.json`);
    return NextResponse.json(out);
}
