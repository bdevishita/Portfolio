import { del, get, put } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";

// Small JSON documents in a private Vercel Blob store.
// Set SAVINGS_DIR to keep them in a local folder instead (for testing).
const DIR = process.env.SAVINGS_DIR;
const PREFIX = "savings/";

export async function read<T>(key: string): Promise<T | null> {
    if (DIR) {
        try {
            return JSON.parse(await fs.readFile(path.join(DIR, key), "utf8"));
        } catch {
            return null;
        }
    }
    const found = await get(PREFIX + key, { access: "private", useCache: false });
    if (!found || !found.stream) return null;
    return (await new Response(found.stream).json()) as T;
}

/** Returns false when overwrite is off and the document already exists */
export async function write(key: string, value: unknown, overwrite = true): Promise<boolean> {
    if (DIR) {
        const file = path.join(DIR, key);
        await fs.mkdir(path.dirname(file), { recursive: true });
        try {
            await fs.writeFile(file, JSON.stringify(value), { flag: overwrite ? "w" : "wx" });
            return true;
        } catch (error) {
            if (!overwrite) return false;
            throw error;
        }
    }
    try {
        await put(PREFIX + key, JSON.stringify(value), {
            access: "private",
            addRandomSuffix: false,
            allowOverwrite: overwrite,
            contentType: "application/json",
        });
        return true;
    } catch (error) {
        if (!overwrite && (await read(key))) return false;
        throw error;
    }
}

export async function remove(key: string) {
    if (DIR) return fs.rm(path.join(DIR, key), { force: true });
    await del(PREFIX + key);
}
