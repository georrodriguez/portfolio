'use client';

import { useState } from 'react';
import ScrollReveal from '@/components/ScrollReveal';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { ARTWORKS, PROFILE_CONFIG } from '@/src/data/portfolioData';

export default function ArtPreviewSection() {
    const previewItems = ARTWORKS.slice(0, 6);
    const [activeId, setActiveId] = useState(previewItems[0]?.id ?? '');
    const activeArt =
        previewItems.find((item) => item.id === activeId) ?? previewItems[0] ?? null;

    if (!activeArt) return null;

    const useThreeCols = previewItems.length >= 5;
    const colCount = useThreeCols ? 3 : 2;
    const columns = Array.from({ length: colCount }, (_, colIdx) =>
        previewItems.filter((_, itemIdx) => itemIdx % colCount === colIdx)
    );

    return (
        <section
            id="art-preview"
            className="relative min-h-[540px] w-full overflow-x-clip overflow-y-hidden border-b border-[#ebe8e1]/15 bg-[#07090d]"
        >
            {/* Fondo inmersivo con zoom lento continuo (Ken Burns) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <img
                    key={activeArt.id}
                    src={activeArt.imageUrl}
                    alt={activeArt.title}
                    className="writing-hero-kenburns h-full w-full object-cover object-[center_24%] opacity-65 brightness-105 saturate-110 will-change-transform"
                />
            </div>

            {/* Viñeta suave para mantener color y legibilidad */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(90deg, rgba(5,6,8,0.88) 0%, rgba(5,6,8,0.56) 48%, rgba(5,6,8,0.22) 100%), linear-gradient(180deg, rgba(5,6,8,0.72) 0%, rgba(5,6,8,0.08) 25%, rgba(5,6,8,0.16) 76%, #050608 100%)',
                }}
            />

            <ScrollReveal>
                <div className="relative z-10 mx-auto grid min-h-[540px] w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-14 md:px-8 lg:grid-cols-12">
                    {/* Izquierda: titular + CTA principal visible + cita */}
                    <div className="lg:col-span-6">
                        <p className="text-[10px] font-semibold tracking-[0.34em] text-[#e0525e]">
                            01 // VISUAL ARCHIVE // {activeArt.category}
                        </p>

                        <h2 className="font-display mt-2 text-[clamp(44px,6.2vw,84px)] leading-[0.94] tracking-[0.04em] text-[#f0ede6] uppercase drop-shadow-[0_14px_36px_rgba(0,0,0,0.9)]">
                            DISCOVER
                            <br />
                            THE ART IN
                            <br />
                            FULL FRAME
                        </h2>

                        <div className="mt-7 flex flex-wrap items-center gap-3.5">
                            <SlideTransitionLink
                                href="/art"
                                direction="right"
                                className="tactical-btn-crimson inline-flex items-center gap-3 border border-[#f0ede6]/35 bg-[#9e1f29] px-6 py-3.5 text-[11px] font-bold tracking-[0.24em] text-white shadow-[0_10px_30px_rgba(158,31,41,0.45)] transition hover:border-white"
                            >
                                <span>OPEN FULL GALLERY</span>
                                <span className="text-sm leading-none">→</span>
                            </SlideTransitionLink>

                            <a
                                href={PROFILE_CONFIG.vgenUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border border-[#ebe8e1]/35 bg-[#050608]/80 px-4 py-3 text-[10px] tracking-[0.2em] text-[#f0ede6]/90 backdrop-blur-sm transition hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                            >
                                {PROFILE_CONFIG.vgenStatus} ↗
                            </a>
                        </div>

                        <p className="mt-2.5 text-[10px] tracking-[0.2em] text-[#d6d3cc]/80">
                            {ARTWORKS.length} {ARTWORKS.length === 1 ? 'WORK' : 'WORKS'} // MASONRY &amp; LIGHTBOX
                        </p>

                        <blockquote className="mt-6 max-w-md border-l-2 border-[#c93642]/80 bg-[#050608]/55 py-2 pr-3 pl-4 backdrop-blur-[2px]">
                            <p className="font-serif-editorial text-xs leading-relaxed text-[#f0ede6]/90 italic">
                                “{activeArt.description}”
                            </p>
                            <footer className="mt-1.5 text-[10px] tracking-[0.22em] text-[#c8c5be]">
                                {activeArt.title} — {activeArt.year}
                            </footer>
                        </blockquote>
                    </div>

                    {/* Derecha: mosaico adaptativo — hover cambia fondo, click abre /art */}
                    <div
                        className={`grid gap-3.5 lg:col-span-6 ${useThreeCols ? 'grid-cols-3' : 'grid-cols-2'
                            }`}
                    >
                        {columns.map((items, colIdx) => (
                            <div
                                key={colIdx}
                                className={`flex flex-col gap-3.5 ${useThreeCols && colIdx === 1
                                        ? 'md:translate-y-6'
                                        : useThreeCols && colIdx === 2
                                            ? 'md:-translate-y-3'
                                            : ''
                                    }`}
                            >
                                {items.map((art) => (
                                    <ArtTile
                                        key={art.id}
                                        art={art}
                                        active={art.id === activeArt.id}
                                        onHover={() => setActiveId(art.id)}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </ScrollReveal>
        </section>
    );
}

function ArtTile({
    art,
    active,
    onHover,
}: {
    art: (typeof ARTWORKS)[number];
    active: boolean;
    onHover: () => void;
}) {
    return (
        <div onMouseEnter={onHover} className="w-full">
            <SlideTransitionLink
                href={`/art?piece=${encodeURIComponent(art.id)}`}
                direction="right"
                className={`writing-card group relative block aspect-[16/10] w-full overflow-hidden border text-left ${active
                        ? 'border-[#e0525e] ring-2 ring-[#e0525e]/50'
                        : 'border-[#ebe8e1]/25 opacity-90 hover:opacity-100'
                    }`}
            >
                <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="writing-card-img h-full w-full object-cover object-[center_22%]"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-[#050608]/85 via-transparent to-transparent p-2.5 transition group-hover:from-[#050608]/95"
                >
                    <span className="truncate text-[10px] font-medium tracking-[0.12em] text-[#f0ede6]">
                        {art.title}
                    </span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#f0ede6]/80 bg-[#050608]/75 text-[10px] text-[#f0ede6]">
                        ↗
                    </span>
                </div>
            </SlideTransitionLink>
        </div>
    );
}