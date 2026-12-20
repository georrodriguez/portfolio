'use client';

import { useEffect, useMemo, useState } from 'react';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { ARTWORKS, PROFILE_CONFIG } from '@/src/data/portfolioData';

type ArtworkItem = (typeof ARTWORKS)[number];

const CATEGORY_META: Array<{
    key: string;
    label: string;
    subtitle: string;
}> = [
        { key: 'ALL', label: 'BROWSE', subtitle: 'full visual archive' },
        { key: 'COMMISSION', label: 'COMMISSIONS', subtitle: 'vgen & client pieces' },
        { key: 'FANART', label: 'FANART', subtitle: 'tactical & character studies' },
        { key: 'ORIGINAL', label: 'ORIGINALS', subtitle: 'oc & dark romance lore' },
        { key: 'CONCEPT', label: 'CONCEPTS', subtitle: 'sketches & atmosphere' },
    ];

const TILE_ASPECTS = [
    'aspect-[3/4]',
    'aspect-[4/5]',
    'aspect-square',
    'aspect-[4/3]',
    'aspect-[3/4]',
    'aspect-[5/4]',
];

export default function ArtArchivePage() {
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
    const [activeArtwork, setActiveArtwork] = useState<ArtworkItem | null>(null);
    const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

    const availableCategories = useMemo(() => {
        const set = new Set(ARTWORKS.map((a) => a.category.toUpperCase()));
        return CATEGORY_META.filter((c) => c.key === 'ALL' || set.has(c.key));
    }, []);

    const filteredArtworks = useMemo(() => {
        if (selectedCategory === 'ALL') return ARTWORKS;
        return ARTWORKS.filter(
            (item) => item.category.toUpperCase() === selectedCategory
        );
    }, [selectedCategory]);

    const heroArtwork = filteredArtworks[0] ?? ARTWORKS[0] ?? null;

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setActiveArtwork(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const toggleSave = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <main className="page-slide-in-right min-h-screen overflow-x-clip bg-[#050608] text-[#f0ede6]">

            {/* TOPBAR LIMPIO */}
            <header
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 50,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '14px 24px',
                    background: 'rgba(5, 6, 8, 0.94)',
                    borderBottom: '1px solid rgba(235, 232, 225, 0.14)',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <SlideTransitionLink
                        href="/"
                        direction="left"
                        className="border border-[#ebe8e1]/25 bg-[#0b0d10] px-3.5 py-1.5 text-[10px] tracking-[0.22em] text-[#f0ede6] transition hover:-translate-x-0.5 hover:bg-[#f0ede6] hover:text-[#050608]"
                    >
                        ← HOME ARCHIVE
                    </SlideTransitionLink>
                    <span className="font-display text-base tracking-[0.14em] text-[#f0ede6]">
                        {PROFILE_CONFIG.brandMain}
                        <span className="ml-1 text-[#a8a6a0]">{PROFILE_CONFIG.brandAccent}</span>
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <a
                        href={PROFILE_CONFIG.vgenUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border border-[#8a1c24] bg-[#8a1c24]/20 px-3.5 py-1.5 text-[10px] tracking-[0.2em] text-[#f0ede6] transition hover:bg-[#8a1c24]"
                    >
                        {PROFILE_CONFIG.vgenStatus} ↗
                    </a>
                    <SlideTransitionLink
                        href="/writing"
                        direction="right"
                        className="text-[10px] tracking-[0.22em] text-[#a8a6a0] transition hover:text-[#f0ede6]"
                    >
                        WRITING →
                    </SlideTransitionLink>
                </div>
            </header>

            {/* 1. HERO ATMOSFÉRICO CENTRADO */}
            {heroArtwork && (
                <section className="relative flex h-[48vh] min-h-[340px] w-full items-center justify-center overflow-hidden border-b border-[#ebe8e1]/15">
                    <img
                        src={heroArtwork.imageUrl}
                        alt={heroArtwork.title}
                        className="writing-hero-kenburns pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_26%] opacity-55 contrast-110 saturate-50"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'radial-gradient(circle at center, rgba(5,6,8,0.28) 0%, rgba(5,6,8,0.88) 100%), linear-gradient(180deg, rgba(5,6,8,0.65) 0%, rgba(5,6,8,0.2) 50%, #050608 100%)',
                        }}
                    />

                    <div className="relative z-10 px-6 text-center">
                        <p className="text-[10px] tracking-[0.42em] text-[#a8a6a0]">
                            VISUAL ARCHIVE // {filteredArtworks.length} WORKS
                        </p>
                        <h1 className="font-serif-editorial mt-2 text-3xl font-bold tracking-[0.28em] text-[#f0ede6] uppercase md:text-6xl">
                            SPECTRAL GALLERY
                        </h1>
                        <p className="mt-3 text-xs italic tracking-[0.14em] text-[#f0ede6]/75">
                            Illustrations, commissions &amp; atmospheric studies
                        </p>
                    </div>
                </section>
            )}

            {/* 2. BARRA EDITORIAL DE NAVEGACIÓN / FILTROS */}
            <nav
                aria-label="Categorías de galería"
                className="border-b border-[#ebe8e1]/12 bg-[#090b0f] px-4 py-5"
            >
                <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-10 gap-y-4">
                    {availableCategories.map((cat) => {
                        const active = selectedCategory === cat.key;
                        return (
                            <button
                                key={cat.key}
                                type="button"
                                onClick={() => setSelectedCategory(cat.key)}
                                className="group text-center transition"
                            >
                                <span
                                    className={`block text-[11px] font-semibold tracking-[0.28em] transition ${active ? 'text-[#c93642]' : 'text-[#f0ede6] group-hover:text-white'
                                        }`}
                                >
                                    {cat.label}
                                </span>
                                <span className="mt-0.5 block font-serif-editorial text-[11px] italic text-[#a8a6a0]">
                                    {cat.subtitle}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </nav>

            {/* 3. MURO MASONRY ESTILO GALERÍA */}
            <section className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-8 md:py-12">
                <div className="columns-1 gap-4 sm:columns-2 lg:columns-4">
                    {filteredArtworks.map((art, index) => {
                        const aspectClass = TILE_ASPECTS[index % TILE_ASPECTS.length];
                        const isSaved = Boolean(savedIds[art.id]);

                        return (
                            <figure
                                key={art.id}
                                onClick={() => setActiveArtwork(art)}
                                className={`writing-card group relative mb-4 break-inside-avoid cursor-pointer overflow-hidden border border-[#ebe8e1]/12 bg-[#0b0d10] ${aspectClass}`}
                            >
                                <img
                                    src={art.imageUrl}
                                    alt={art.title}
                                    loading="lazy"
                                    className="writing-card-img h-full w-full object-cover object-[center_22%]"
                                />

                                {/* Overlay al hover */}
                                <div
                                    className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                    style={{
                                        background:
                                            'linear-gradient(180deg, rgba(5,6,8,0.65) 0%, rgba(5,6,8,0.12) 45%, rgba(5,6,8,0.92) 100%)',
                                    }}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="bg-[#8a1c24] px-2 py-0.5 text-[9px] font-semibold tracking-[0.2em] text-white">
                                            {art.category}
                                        </span>
                                        <span className="text-[10px] tracking-[0.2em] text-[#f0ede6]/85">
                                            {art.year}
                                        </span>
                                    </div>

                                    <div>
                                        <figcaption className="font-serif-editorial text-base font-bold text-[#f0ede6]">
                                            {art.title}
                                        </figcaption>
                                        <p className="mt-1 line-clamp-2 text-[11px] text-[#f0ede6]/75">
                                            {art.description}
                                        </p>
                                    </div>
                                </div>

                                {/* Botón inferior sutil de guardado local */}
                                <button
                                    type="button"
                                    onClick={(e) => toggleSave(art.id, e)}
                                    aria-label={isSaved ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                                    className={`absolute right-3 bottom-3 z-10 border px-2.5 py-1 text-[10px] tracking-[0.16em] opacity-0 transition group-hover:opacity-100 ${isSaved
                                        ? 'border-[#8a1c24] bg-[#8a1c24] text-white opacity-100'
                                        : 'border-[#ebe8e1]/30 bg-[#050608]/85 text-[#f0ede6]'
                                        }`}
                                >
                                    {isSaved ? '♥ SAVED' : '♡ SAVE'}
                                </button>
                            </figure>
                        );
                    })}
                </div>
            </section>

            {/* 4. MODAL LIGHTBOX */}
            {activeArtwork && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setActiveArtwork(null)}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050608]/92 p-4 backdrop-blur-md md:p-8"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="tab-panel-enter grid w-full max-w-5xl grid-cols-1 overflow-hidden border border-[#ebe8e1]/25 bg-[#0b0d10] lg:grid-cols-12"
                    >
                        <div className="flex max-h-[75vh] items-center justify-center bg-[#050608] lg:col-span-8">
                            <img
                                src={activeArtwork.imageUrl}
                                alt={activeArtwork.title}
                                className="max-h-[75vh] w-full object-contain"
                            />
                        </div>

                        <div className="flex flex-col justify-between border-t border-[#ebe8e1]/15 p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
                            <div>
                                <div className="flex items-center justify-between">
                                    <span className="bg-[#8a1c24] px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.2em] text-white">
                                        {activeArtwork.category}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setActiveArtwork(null)}
                                        className="text-xs tracking-[0.2em] text-[#a8a6a0] hover:text-[#f0ede6]"
                                    >
                                        CLOSE ✕
                                    </button>
                                </div>

                                <h2 className="font-serif-editorial mt-4 text-2xl font-bold text-[#f0ede6]">
                                    {activeArtwork.title}
                                </h2>
                                <p className="mt-1 text-[10px] tracking-[0.22em] text-[#a8a6a0]">
                                    YEAR // {activeArtwork.year}
                                </p>
                                <p className="mt-4 text-sm leading-relaxed text-[#f0ede6]/85">
                                    {activeArtwork.description}
                                </p>
                            </div>

                            <div className="mt-6 flex flex-col gap-2.5 border-t border-[#ebe8e1]/15 pt-5">
                                <a
                                    href={PROFILE_CONFIG.vgenUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="tactical-btn-crimson bg-[#8a1c24] py-2.5 text-center text-[10px] font-semibold tracking-[0.22em] text-white"
                                >
                                    COMMISSION ON VGEN ↗
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setActiveArtwork(null)}
                                    className="border border-[#ebe8e1]/25 bg-[#050608] py-2 text-[10px] tracking-[0.2em] text-[#a8a6a0] hover:text-[#f0ede6]"
                                >
                                    BACK TO GALLERY
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}