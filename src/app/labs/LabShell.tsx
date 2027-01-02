import SiteNav from "@/components/SiteNav";
import type { ReactNode } from "react";
import "./lab.css";

/** Shared page frame (nav, content width, footer) for every page under /labs. */
export default function LabShell({ children }: { children: ReactNode }) {
    return (
        <div className="lab">
            <div className="wrap">
                <SiteNav current="lab" />

                {children}

                <footer>
                    <div className="fgrid">
                        <div><h5>Index</h5><a href="/#work">Work</a><a href="/labs">Lab</a><a href="/about">About</a></div>
                        <div>
                            <h5>Elsewhere</h5>
                            <a href="https://linkedin.com/in/ishita-dev" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                            <a href="mailto:b.devishita@gmail.com">Email</a>
                            <a href="https://behance.net/devishita" target="_blank" rel="noopener noreferrer">Behance</a>
                            <a href="https://dribbble.com/b_ishita" target="_blank" rel="noopener noreferrer">Dribbble</a>
                        </div>
                        <div><h5>Based in</h5><span>Varanasi, UP</span></div>
                        <div><h5>About this site</h5><span>Typeset in Manrope, Host Grotesk &amp; Geist Mono.</span></div>
                    </div>
                    <a className="touch" href="mailto:b.devishita@gmail.com">let’s get in touch</a>
                    <p className="fine">Ishita Dev © 2026.</p>
                </footer>
            </div>
        </div>
    );
}
