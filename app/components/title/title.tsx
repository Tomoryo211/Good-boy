"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./title.css";

type TitleProps = {
    onStart: () => void;
};

export default function Title({ onStart }: TitleProps) {
    const [selected, setSelected] = useState(0);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setSelected((current) => (current + (event.key === "ArrowDown" ? 1 : -1) + 2) % 2);
        }
        if (event.key === "Enter") {
            if (selected === 0) {
                onStart();
            } else {
                window.location.href = "/chapter-01";
            }
        }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selected, onStart]);

    return (
        <main className="title-screen">
            <section className="menu-panel" aria-label="タイトルメニュー">
                <img src="/titile.png" alt="GOOD BOY" style={{ width: "100%", height: "auto", marginBottom: 20 }} />
                    <nav className="menu" aria-label="ゲームメニュー">
                        <Link href="/" className={`menu-item ${selected === 0 ? "is-selected" : ""}`} onClick={(event) => { event.preventDefault(); onStart(); }} onMouseEnter={() => setSelected(0)} onFocus={() => setSelected(0)}>はじめから</Link>
                        <Link href="/chapter-01" className={`menu-item ${selected === 1 ? "is-selected" : ""}`} onMouseEnter={() => setSelected(1)} onFocus={() => setSelected(1)}>つづきから</Link>
                    </nav>
            </section>
        </main>
    );
}
