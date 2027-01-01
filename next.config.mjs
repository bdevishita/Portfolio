// Where the Daily Brief app is deployed. It is served through this site at
// /labs/daily-brief/live/ so visitors never leave ishitadev.com.
// DAILY_BRIEF_ORIGIN lets you point at a preview deployment when testing.
const DAILY_BRIEF_ORIGIN = process.env.DAILY_BRIEF_ORIGIN || "https://design-topic-generator.vercel.app";

/** @type {import('next').NextConfig} */
const nextConfig = {
    // The proxied app loads its files with relative paths (base: "./"), so its
    // URL must keep the trailing slash: /labs/daily-brief/live/
    // (src/middleware.ts adds the slash when someone leaves it off.)
    skipTrailingSlashRedirect: true,

    // @vercel/blob brings a newer undici that this Next version cannot bundle
    experimental: {
        serverComponentsExternalPackages: ["@vercel/blob", "undici"],
    },

    async redirects() {
        return [
            // /lab was the first URL for the Lab page; keep old links working
            { source: "/lab", destination: "/labs", permanent: true },
            // Cekura case studies are locked for now: remove these two lines to reopen them
            { source: "/cekura-brand.html", destination: "/#work", permanent: false },
            { source: "/cekura-product.html", destination: "/#work", permanent: false },
        ];
    },

    async rewrites() {
        return {
            // The home page is the static design in /public (index.html)
            beforeFiles: [
                { source: "/", destination: "/index.html" },
                { source: "/about", destination: "/about.html" },
                // Cranky Crab's Happy Day: the full-screen book reader (static, lives in /public/cranky-crab)
                { source: "/labs/cranky-crab/read", destination: "/cranky-crab/index.html" },
                // 52 week saving challenge (static, lives in /public/savings; accounts use /api/savings)
                { source: "/labs/savings-challenge/live", destination: "/savings/index.html" },
            ],
            afterFiles: [
                // Serve the app from its own deployment, under this path
                { source: "/labs/daily-brief/live/:path*", destination: `${DAILY_BRIEF_ORIGIN}/:path*` },
            ],
        };
    },
};

export default nextConfig;
