'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ARTWORKS, ArtworkItem, PROFILE_CONFIG } from '@/src/data/portfolioData';

const CATEGORIES = ['ALL', 'ILLUSTRATION', 'CHARACTER DESIGN', 'SKETCH'] as const;
const AUTOPLAY_MS = 5500;

export default function ArtSection() {
    const [activeFilter, setActiveFilter] = useState<(typeof CATEGORIES)[number]>('ALL');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedArt, setSelectedArt] = useState<ArtworkItem | null>(null);
    const [autoplayEnabled, setAutoplayEnabled] = useState(true);
    const [isHovered, setIsHovered] = useState(false);
    const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

    const stageRef = useRef<HTMLDivElement | null>(null);
    const fullscreenContainerRef = useRef<HTMLDivElement | null>(null);
    const modalFullscreenContainerRef = useRef<HTMLDivElement | null>(null);

    const filtered =
        activeFilter === 'ALL'
            ? ARTWORKS
            : ARTWORKS.filter((art) => art.category === activeFilter);

    const safeIndex = filtered.length > 0 ? currentIndex % filtered.length : 0;
    const activeArt = filtered[safeIndex] ?? null;

    const handleFilterChange = (cat: (typeof CATEGORIES)[number]) => {
        setActiveFilter(cat);
        setCurrentIndex(0);
    };

    const handlePrev = useCallback(() => {
        if (filtered.length === 0) return;
        setCurrentIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    }, [filtered.length]);

    const handleNext = useCallback(() => {
        if (filtered.length === 0) return;
        setCurrentIndex((prev) => (prev + 1) % filtered.length);
    }, [filtered.length]);

    // Detectar entrada/salida real del modo pantalla completa del navegador
    useEffect(() => {
        const onFullscreenChange = () => {
            setIsNativeFullscreen(Boolean(document.fullscreenElement));
        };
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, []);

    // Autoplay con pausa en hover, fullscreen o modal abierto
    useEffect(() => {
        if (
            !autoplayEnabled ||
            isHovered ||
            isNativeFullscreen ||
            selectedArt ||
            filtered.length <= 1
        ) {
            return;
        }
        const timer = window.setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % filtered.length);
        }, AUTOPLAY_MS);

        return () => window.clearInterval(timer);
    }, [autoplayEnabled, isHovered, isNativeFullscreen, selectedArt, filtered.length]);

    // Navegación por teclado
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (selectedArt) {
                if (e.key === 'Escape') setSelectedArt(null);
                return;
            }
            if (e.key === 'ArrowLeft') handlePrev();
            if (e.key === 'ArrowRight') handleNext();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedArt, handlePrev, handleNext]);

    // Fullscreen real y visible solo con la imagen completa
    const handleStageFullscreen = async (art: ArtworkItem | null) => {
        if (!art) return;
        const containerEl = fullscreenContainerRef.current;

        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
                return;
            }
            if (containerEl?.requestFullscreen) {
                await containerEl.requestFullscreen();
                return;
            }
        } catch {
            // Fallback si el navegador bloquea la API de Fullscreen
        }

        setSelectedArt(art);
    };

    const handleModalFullscreen = async () => {
        const containerEl = modalFullscreenContainerRef.current;
        if (!containerEl?.requestFullscreen) return;

        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else {
                await containerEl.requestFullscreen();
            }
        } catch {
            // Ignorar si el navegador lo bloquea
        }
    };

    return (
        <section className="w-full py-6 md:py-8">
            {/* Cabecera compacta */}
            <div className="mb-4 flex flex-col justify-between gap-3 border-b border-[#ebe8e1]/20 px-4 pb-4 md:flex-row md:items-end md:px-6">
                <div>
                    <p className="text-[10px] tracking-[0.32em] text-[#a8a6a0]">
                        01 // VISUAL ARCHIVE &amp; COMMISSIONS
                    </p>
                    <h2 className="font-display mt-1 text-3xl tracking-[0.08em] text-[#f0ede6] md:text-5xl">
                        DIGITAL ART &amp; VGEN
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap gap-1.5">
                        {CATEGORIES.map((cat) => {
                            const isActive = activeFilter === cat;
                            return (
                                <button
                                    key={cat}
                                    onClick={() => handleFilterChange(cat)}
                                    className={`border px-3 py-1.5 text-[10px] tracking-[0.2em] transition ${isActive
                                            ? 'border-[#f0ede6] bg-[#f0ede6] font-semibold text-[#050608]'
                                            : 'border-[#ebe8e1]/20 bg-[#0b0d10] text-[#a8a6a0] hover:border-[#ebe8e1]/50 hover:text-[#f0ede6]'
                                        }`}
                                >
                                    {cat}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => setAutoplayEnabled((prev) => !prev)}
                        className={`border px-3 py-1.5 text-[10px] tracking-[0.2em] transition ${autoplayEnabled
                                ? 'border-[#f0ede6]/60 bg-[#0b0d10] text-[#f0ede6]'
                                : 'border-[#ebe8e1]/20 bg-[#050608] text-[#a8a6a0]'
                            }`}
                    >
                        {autoplayEnabled ? 'AUTOPLAY // ON' : 'AUTOPLAY // OFF'}
                    </button>

                    <a
                        href={PROFILE_CONFIG.vgenUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border border-[#f0ede6]/70 bg-[#f0ede6] px-4 py-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#050608] transition hover:bg-transparent hover:text-[#f0ede6]"
                    >
                        {PROFILE_CONFIG.vgenStatus} ↗
                    </a>
                </div>
            </div>

            {!activeArt ? (
                <div className="mx-4 border border-[#ebe8e1]/20 bg-[#0b0d10] p-10 text-center text-xs tracking-[0.22em] text-[#a8a6a0] md:mx-6">
                    NO ARTWORKS IN THIS CATEGORY.
                </div>
            ) : (
                <div
                    ref={stageRef}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    className="relative flex h-[min(86dvh,760px)] max-h-[100dvh] w-full flex-col justify-between overflow-hidden border-y border-[#ebe8e1]/20 bg-[#050608]"
                >
                    {/* Contenedor exclusivo para Fullscreen: invisible fuera de fullscreen, 100% visible al entrar */}
                    <div
                        ref={fullscreenContainerRef}
                        className={
                            isNativeFullscreen
                                ? 'fixed inset-0 z-50 flex h-screen w-screen items-center justify-center bg-[#050608] p-4'
                                : 'pointer-events-none fixed top-0 left-0 -z-50 h-px w-px overflow-hidden opacity-0'
                        }
                    >
                        <img
                            src={activeArt.imageUrl}
                            alt={activeArt.title}
                            className="max-h-full max-w-full object-contain"
                        />
                        {isNativeFullscreen && (
                            <button
                                onClick={() => document.exitFullscreen?.()}
                                className="fixed top-5 right-5 border border-[#ebe8e1]/45 bg-[#050608]/85 px-4 py-2 text-[10px] tracking-[0.22em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608]"
                            >
                                EXIT FULLSCREEN [ESC]
                            </button>
                        )}
                    </div>

                    {/* Imagen activa con brillo natural */}
                    <img
                        key={activeArt.id}
                        src={activeArt.imageUrl}
                        alt={activeArt.title}
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_24%] brightness-105 contrast-[1.03] transition duration-500"
                    />

                    {/* Viñeta suave: protege texto a la izquierda y miniaturas abajo sin apagar la obra */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(90deg, rgba(5,6,8,0.78) 0%, rgba(5,6,8,0.34) 42%, rgba(5,6,8,0.06) 100%), linear-gradient(180deg, rgba(5,6,8,0.35) 0%, transparent 28%, rgba(5,6,8,0.86) 100%)',
                        }}
                    />

                    {/* Fila superior dentro del stage */}
                    <div className="relative z-10 flex items-center justify-between gap-4 px-4 pt-5 md:px-10 md:pt-7">
                        <span className="border-b border-[#f0ede6]/60 pb-1 text-[10px] tracking-[0.3em] text-[#f0ede6]">
                            {activeArt.category} // {activeArt.year}
                        </span>

                        <div className="flex items-center gap-2">
                            <span className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                {String(safeIndex + 1).padStart(2, '0')} /{' '}
                                {String(filtered.length).padStart(2, '0')}
                            </span>
                            <button
                                onClick={() => handleStageFullscreen(activeArt)}
                                className="border border-[#ebe8e1]/40 bg-[#050608]/80 px-3 py-1 text-[10px] tracking-[0.2em] text-[#f0ede6] transition hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                            >
                                FULLSCREEN
                            </button>
                        </div>
                    </div>

                    {/* Info editorial + tira de miniaturas superpuesta al estilo de la referencia */}
                    <div className="relative z-10 flex flex-col gap-5 px-4 pb-5 md:px-10 md:pb-7">
                        <div className="max-w-xl">
                            <h3 className="font-serif-editorial text-2xl font-bold tracking-[0.08em] text-[#f0ede6] uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] md:text-4xl">
                                {activeArt.title}
                            </h3>
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#f0ede6]/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                                {activeArt.description}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <button
                                    onClick={() => handleStageFullscreen(activeArt)}
                                    className="border border-[#f0ede6]/70 bg-[#050608]/80 px-4 py-1.5 text-[10px] font-semibold tracking-[0.24em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608]"
                                >
                                    FULLSCREEN
                                </button>
                                <a
                                    href={PROFILE_CONFIG.vgenUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="border border-[#ebe8e1]/30 bg-[#050608]/55 px-4 py-1.5 text-[10px] tracking-[0.22em] text-[#f0ede6]/85 transition hover:border-[#f0ede6] hover:text-[#f0ede6]"
                                >
                                    COMMISSION SIMILAR ↗
                                </a>
                            </div>
                        </div>

                        {/* Flechas + miniaturas integradas en el borde inferior */}
                        <div className="relative flex items-center gap-2 md:gap-3">
                            <button
                                onClick={handlePrev}
                                aria-label="Imagen anterior"
                                className="flex h-16 w-9 shrink-0 items-center justify-center border border-[#c8a45d]/60 bg-[#050608]/90 text-lg text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608] md:h-20 md:w-10"
                            >
                                &lt;
                            </button>

                            <div className="flex flex-1 gap-2 overflow-x-auto py-0.5">
                                {filtered.map((art, idx) => {
                                    const isCurrent = idx === safeIndex;
                                    return (
                                        <button
                                            key={art.id}
                                            onClick={() => setCurrentIndex(idx)}
                                            className={`group relative h-16 w-24 shrink-0 overflow-hidden border transition md:h-20 md:w-32 ${isCurrent
                                                    ? 'border-b-2 border-[#f0ede6] opacity-100'
                                                    : 'border-[#ebe8e1]/20 opacity-60 hover:border-[#ebe8e1]/50 hover:opacity-95'
                                                }`}
                                        >
                                            <img
                                                src={art.imageUrl}
                                                alt={art.title}
                                                className="h-full w-full object-cover transition group-hover:scale-105"
                                            />
                                            <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-[#050608]/85 px-1.5 py-0.5 text-left text-[9px] tracking-[0.14em] text-[#f0ede6]">
                                                {art.title}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={handleNext}
                                aria-label="Imagen siguiente"
                                className="flex h-16 w-9 shrink-0 items-center justify-center border border-[#c8a45d]/60 bg-[#050608]/90 text-lg text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608] md:h-20 md:w-10"
                            >
                                &gt;
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Fallback solo si el navegador bloquea la API de Fullscreen */}
            {selectedArt && (
                <div
                    onClick={() => setSelectedArt(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 backdrop-blur-sm md:p-6"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden border border-[#ebe8e1]/30 bg-[#0b0d10] p-4 md:p-6"
                    >
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <span className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                {selectedArt.category} // {selectedArt.year}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleModalFullscreen}
                                    className="border border-[#ebe8e1]/35 px-3 py-1 text-[10px] tracking-[0.2em] text-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                                >
                                    FULLSCREEN
                                </button>
                                <button
                                    onClick={() => setSelectedArt(null)}
                                    className="border border-[#ebe8e1]/30 px-3 py-1 text-[10px] tracking-[0.2em] text-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                                >
                                    CLOSE [X]
                                </button>
                            </div>
                        </div>

                        <div
                            ref={modalFullscreenContainerRef}
                            className="flex min-h-0 flex-1 items-center justify-center bg-[#050608]"
                        >
                            <img
                                src={selectedArt.imageUrl}
                                alt={selectedArt.title}
                                className="max-h-[72dvh] w-auto max-w-full object-contain"
                            />
                        </div>

                        <div className="mt-4">
                            <h3 className="font-serif-editorial text-xl font-bold tracking-[0.06em] text-[#f0ede6]">
                                {selectedArt.title}
                            </h3>
                            <p className="mt-1 text-sm text-[#a8a6a0]">{selectedArt.description}</p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}