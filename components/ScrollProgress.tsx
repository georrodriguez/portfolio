'use client';

import { useEffect, useState } from 'react';

export default function ScrollProgress() {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        let rafId = 0;

        const update = () => {
            const doc = document.documentElement;
            const maxScroll = doc.scrollHeight - window.innerHeight;
            const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
            setProgress(pct);
            rafId = 0;
        };

        const onScroll = () => {
            if (!rafId) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (rafId) window.cancelAnimationFrame(rafId);
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-50 h-[2px] w-full bg-transparent"
        >
            <div
                className="h-full bg-[#f0ede6] shadow-[0_0_10px_rgba(240,237,230,0.65)] transition-[width] duration-75 ease-out"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}