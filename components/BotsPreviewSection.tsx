'use client';

import { useEffect, useState } from 'react';
import ScrollReveal from '@/components/ScrollReveal';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { JANITOR_BOTS, PROFILE_CONFIG } from '@/src/data/portfolioData';

type BotItem = (typeof JANITOR_BOTS)[number];
type PauseTarget = 'portrait' | 'roster' | 'modes' | 'controls';

interface BotModeTab {
    id: string;
    label: string;
    symbol: string;
    summary: string;
}

const AUTOPLAY_MS = 6500;

function getBotModes(bot: BotItem): BotModeTab[] {
    const anyBot = bot as Record<string, unknown>;
    const customModes = Array.isArray(anyBot.modes) ? (anyBot.modes as BotModeTab[]) : null;
    if (customModes && customModes.length > 0) return customModes;

    const opener =
        typeof anyBot.openingScene === 'string'
            ? anyBot.openingScene
            : typeof anyBot.greeting === 'string'
                ? anyBot.greeting
                : bot.description;

    const tagsText = Array.isArray(bot.tags) ? bot.tags.join(' · ') : '18+ · ROLEPLAY';

    return [
        {
            id: 'dossier',
            label: 'DOSSIER',
            symbol: '◈',
            summary: bot.description,
        },
        {
            id: 'opener',
            label: 'OPENING SCENE',
            symbol: '▶',
            summary: opener,
        },
        {
            id: 'tags',
            label: 'TAGS & TONE',
            symbol: '✦',
            summary: `Classification: ${tagsText}`,
        },
        {
            id: 'protocol',
            label: 'JANITOR LINK',
            symbol: '⚑',
            summary: 'Ready for character chat. Lock in to open the full bot roster and launch.',
        },
    ];
}

export default function BotsPreviewSection() {
    const roster = JANITOR_BOTS.slice(0, 7);
    const [selectedId, setSelectedId] = useState<string>(roster[0]?.id ?? '');
    const [activeModeIdx, setActiveModeIdx] = useState<number>(0);
    const [autoplayEnabled, setAutoplayEnabled] = useState<boolean>(true);
    const [pauseTargets, setPauseTargets] = useState<Record<PauseTarget, boolean>>({
        portrait: false,
        roster: false,
        modes: false,
        controls: false,
    });

    const activeIndex = Math.max(
        0,
        roster.findIndex((b) => b.id === selectedId)
    );
    const activeBot = roster[activeIndex] ?? roster[0] ?? null;

    const isHoverPaused = Object.values(pauseTargets).some(Boolean);
    const isRunning = autoplayEnabled && !isHoverPaused && roster.length > 1;

    useEffect(() => {
        setActiveModeIdx(0);
    }, [selectedId]);

    useEffect(() => {
        if (!isRunning) return;

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) return;

        const timer = window.setInterval(() => {
            setSelectedId((prev) => {
                const idx = roster.findIndex((b) => b.id === prev);
                const nextIdx = idx >= 0 ? (idx + 1) % roster.length : 0;
                return roster[nextIdx].id;
            });
        }, AUTOPLAY_MS);

        return () => window.clearInterval(timer);
    }, [isRunning, roster]);

    if (!activeBot) return null;

    const setTargetHover = (target: PauseTarget, hovered: boolean) => {
        setPauseTargets((prev) =>
            prev[target] === hovered ? prev : { ...prev, [target]: hovered }
        );
    };

    const modes = getBotModes(activeBot);
    const currentMode = modes[activeModeIdx] ?? modes[0];
    const anyBot = activeBot as Record<string, unknown>;
    const avatarSrc =
        (typeof anyBot.avatarUrl === 'string' && anyBot.avatarUrl) ||
        (typeof anyBot.imageUrl === 'string' && anyBot.imageUrl) ||
        '/bg-task-force.jpg';
    const codeLabel =
        (typeof anyBot.code === 'string' && anyBot.code) ||
        `BOT // ${String(activeBot.id).toUpperCase()}`;
    const botUrl =
        (typeof anyBot.janitorUrl === 'string' && anyBot.janitorUrl) ||
        (typeof anyBot.url === 'string' && anyBot.url) ||
        PROFILE_CONFIG.janitorProfileUrl;

    const handleManualSelect = (botId: string) => {
        setSelectedId(botId);
        setAutoplayEnabled(false);
    };

    const stepRoster = (delta: number) => {
        const nextIdx = (activeIndex + delta + roster.length) % roster.length;
        setSelectedId(roster[nextIdx].id);
        setAutoplayEnabled(false);
    };

    return (
        <section
            id="bots-preview"
            className="relative w-full overflow-x-clip border-b border-[#ebe8e1]/15 bg-[#06080c]"
        >
            {/* Fondo atmosférico con halo radial */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 50% 42%, rgba(138, 28, 36, 0.22) 0%, rgba(11, 14, 20, 0.92) 55%, #050608 100%)',
                }}
            />

            <ScrollReveal>
                <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-8 px-4 py-12 md:px-8">
                    {/* Fila superior: badge de archivo + controles de carrusel + accesos */}
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="border border-[#ebe8e1]/20 bg-[#0b0d10]/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-[9.5px] tracking-[0.3em] text-[#e0525e]">
                                03 // JANITORAI ROSTER
                            </p>
                            <div className="mt-1 flex items-center gap-3">
                                <span className="font-display text-xl tracking-[0.1em] text-[#f0ede6]">
                                    CHARACTER SELECT
                                </span>
                                <span className="border border-[#e0525e]/50 bg-[#8a1c24]/25 px-2 py-0.5 text-[10px] font-semibold text-[#f0ede6]">
                                    {activeIndex + 1}/{JANITOR_BOTS.length}
                                </span>
                            </div>

                            {/* Barra de progreso del autoplay */}
                            <div className="mt-2.5 h-[2px] w-full overflow-hidden bg-[#ebe8e1]/15">
                                <div
                                    key={`${activeBot.id}-${isRunning ? 'run' : 'pause'}`}
                                    className={
                                        isRunning ? 'art-autoplay-bar h-full bg-[#e0525e]' : 'h-full bg-[#e0525e]/40'
                                    }
                                    style={
                                        isRunning
                                            ? ({ '--autoplay-ms': `${AUTOPLAY_MS}ms` } as React.CSSProperties)
                                            : { width: '100%' }
                                    }
                                />
                            </div>
                        </div>

                        <div
                            onMouseEnter={() => setTargetHover('controls', true)}
                            onMouseLeave={() => setTargetHover('controls', false)}
                            className="flex flex-wrap items-center gap-2.5"
                        >
                            {roster.length > 1 && (
                                <div className="flex items-center border border-[#ebe8e1]/25 bg-[#0b0d10]/85">
                                    <button
                                        type="button"
                                        onClick={() => stepRoster(-1)}
                                        aria-label="Anterior personaje"
                                        className="px-3 py-2.5 text-[10px] text-[#f0ede6]/85 transition hover:bg-[#ebe8e1]/10 hover:text-white"
                                    >
                                        ←
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setAutoplayEnabled((prev) => !prev)}
                                        className="border-x border-[#ebe8e1]/20 px-3.5 py-2.5 text-[10px] tracking-[0.2em] text-[#f0ede6]/90 transition hover:text-white"
                                    >
                                        {autoplayEnabled ? (isHoverPaused ? 'PAUSED' : 'AUTO ON') : 'AUTO OFF'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => stepRoster(1)}
                                        aria-label="Siguiente personaje"
                                        className="px-3 py-2.5 text-[10px] text-[#f0ede6]/85 transition hover:bg-[#ebe8e1]/10 hover:text-white"
                                    >
                                        →
                                    </button>
                                </div>
                            )}

                            <a
                                href={PROFILE_CONFIG.janitorProfileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border border-[#ebe8e1]/25 bg-[#0b0d10]/85 px-4 py-2.5 text-[10px] tracking-[0.2em] text-[#f0ede6]/85 transition hover:border-[#f0ede6] hover:text-white"
                            >
                                JANITOR PROFILE ↗
                            </a>
                            <SlideTransitionLink
                                href="/bots"
                                direction="right"
                                className="tactical-btn-crimson border border-[#f0ede6]/30 bg-[#9e1f29] px-5 py-2.5 text-[10px] font-semibold tracking-[0.22em] text-white"
                            >
                                FULL ROSTER →
                            </SlideTransitionLink>
                        </div>
                    </div>

                    {/* Escenario central: retrato + ficha lateral */}
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                        {/* Retrato del personaje (pausa al hacer hover sobre la imagen/tarjeta) */}
                        <div className="relative flex items-center justify-center lg:col-span-7">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#8a1c24]/25 blur-3xl"
                            />
                            <div
                                key={activeBot.id}
                                onMouseEnter={() => setTargetHover('portrait', true)}
                                onMouseLeave={() => setTargetHover('portrait', false)}
                                className="tab-panel-enter relative h-[380px] w-full max-w-[460px] overflow-hidden border border-[#ebe8e1]/15 bg-[#0b0d10] shadow-[0_24px_70px_rgba(0,0,0,0.85)] sm:h-[430px]"
                            >
                                <img
                                    src={avatarSrc}
                                    alt={activeBot.name}
                                    className="h-full w-full object-cover object-[center_18%]"
                                />
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0"
                                    style={{
                                        background:
                                            'linear-gradient(180deg, transparent 52%, rgba(5,6,8,0.92) 100%)',
                                    }}
                                />
                                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
                                    <div>
                                        <p className="text-[9.5px] tracking-[0.26em] text-[#e0525e]">
                                            {codeLabel}
                                        </p>
                                        <p className="font-display text-2xl tracking-[0.06em] text-[#f0ede6]">
                                            {activeBot.name}
                                        </p>
                                    </div>
                                    <a
                                        href={botUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="border border-[#ebe8e1]/35 bg-[#050608]/85 px-3 py-1.5 text-[9.5px] font-semibold tracking-[0.2em] text-[#f0ede6] transition hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                                    >
                                        CHAT ↗
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Panel derecho: nombre, modos (iconos) y caja de lore */}
                        <div className="lg:col-span-5">
                            <p className="text-[10px] tracking-[0.3em] text-[#a8a6a0]">
                                {codeLabel}
                            </p>
                            <h2 className="font-display mt-1 text-[clamp(46px,6vw,78px)] leading-[0.92] tracking-[0.04em] text-[#f0ede6] uppercase">
                                {activeBot.name}
                            </h2>

                            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#f0ede6]/80">
                                {activeBot.description}
                            </p>

                            {/* 4 iconos de modos/secciones (pausa al hacer hover sobre los botones) */}
                            <div
                                onMouseEnter={() => setTargetHover('modes', true)}
                                onMouseLeave={() => setTargetHover('modes', false)}
                                className="mt-6 flex flex-wrap gap-2.5"
                            >
                                {modes.map((mode, idx) => {
                                    const selected = idx === activeModeIdx;
                                    return (
                                        <button
                                            key={mode.id}
                                            type="button"
                                            onClick={() => {
                                                setActiveModeIdx(idx);
                                                setAutoplayEnabled(false);
                                            }}
                                            title={mode.label}
                                            aria-label={mode.label}
                                            className={`flex h-12 w-12 items-center justify-center border text-base transition ${selected
                                                    ? 'border-[#e0525e] bg-[#8a1c24]/25 text-white ring-2 ring-[#e0525e]/50'
                                                    : 'border-[#ebe8e1]/20 bg-[#0b0d10] text-[#a8a6a0] hover:border-[#ebe8e1]/50 hover:text-[#f0ede6]'
                                                }`}
                                        >
                                            {mode.symbol}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Recuadro de detalle del modo activo */}
                            <div className="mt-4 border border-[#ebe8e1]/20 bg-[#0b0d10]/90 p-5">
                                <p className="text-[10px] font-semibold tracking-[0.26em] text-[#e0525e] uppercase">
                                    {currentMode.label}
                                </p>
                                <p className="mt-2 text-xs leading-relaxed text-[#f0ede6]/85 md:text-sm">
                                    {currentMode.summary}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Barra inferior de selección de personajes (pausa al hacer hover sobre las tarjetas) */}
                    <div
                        onMouseEnter={() => setTargetHover('roster', true)}
                        onMouseLeave={() => setTargetHover('roster', false)}
                        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7"
                    >
                        {roster.map((bot) => {
                            const isSelected = bot.id === activeBot.id;
                            const botAny = bot as Record<string, unknown>;
                            const thumb =
                                (typeof botAny.avatarUrl === 'string' && botAny.avatarUrl) ||
                                (typeof botAny.imageUrl === 'string' && botAny.imageUrl) ||
                                '/bg-task-force.jpg';

                            return (
                                <div
                                    key={bot.id}
                                    className={`flex flex-col overflow-hidden border transition ${isSelected
                                            ? 'border-[#e0525e] bg-[#141014] shadow-[0_0_24px_rgba(224,82,94,0.3)]'
                                            : 'border-[#ebe8e1]/15 bg-[#0b0d10] opacity-80 hover:opacity-100'
                                        }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleManualSelect(bot.id)}
                                        className="group relative aspect-[4/3] w-full overflow-hidden text-left"
                                    >
                                        <img
                                            src={thumb}
                                            alt={bot.name}
                                            className="h-full w-full object-cover object-[center_20%] transition duration-300 group-hover:scale-105"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608]/90 via-transparent to-transparent"
                                        />
                                        <span className="absolute right-2 bottom-1.5 left-2 truncate text-[10px] font-semibold tracking-[0.16em] text-[#f0ede6] uppercase">
                                            {bot.name}
                                        </span>
                                    </button>

                                    {isSelected ? (
                                        <SlideTransitionLink
                                            href={`/bots?bot=${encodeURIComponent(bot.id)}`}
                                            direction="right"
                                            className="bg-[#f0ede6] py-1.5 text-center text-[9.5px] font-bold tracking-[0.24em] text-[#050608] transition hover:bg-[#e0525e] hover:text-white"
                                        >
                                            LOCK IN →
                                        </SlideTransitionLink>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleManualSelect(bot.id)}
                                            className="border-t border-[#ebe8e1]/10 py-1.5 text-[9px] tracking-[0.2em] text-[#a8a6a0] transition hover:text-[#f0ede6]"
                                        >
                                            SELECT
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </ScrollReveal>
        </section>
    );
}