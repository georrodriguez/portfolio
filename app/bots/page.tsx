'use client';

import { useEffect, useMemo, useState } from 'react';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { JANITOR_BOTS, PROFILE_CONFIG } from '@/src/data/portfolioData';

type BotItem = (typeof JANITOR_BOTS)[number];

function getBotImage(bot: BotItem): string {
    const anyBot = bot as Record<string, unknown>;
    if (typeof anyBot.avatarUrl === 'string' && anyBot.avatarUrl) return anyBot.avatarUrl;
    if (typeof anyBot.imageUrl === 'string' && anyBot.imageUrl) return anyBot.imageUrl;
    return '/bg-task-force.jpg';
}

function getBotUrl(bot: BotItem): string {
    const anyBot = bot as Record<string, unknown>;
    if (typeof anyBot.janitorUrl === 'string' && anyBot.janitorUrl) return anyBot.janitorUrl;
    if (typeof anyBot.url === 'string' && anyBot.url) return anyBot.url;
    return PROFILE_CONFIG.janitorProfileUrl;
}

function getBotTextField(bot: BotItem, keys: string[], fallback = ''): string {
    const anyBot = bot as Record<string, unknown>;
    for (const key of keys) {
        const val = anyBot[key];
        if (typeof val === 'string' && val.trim().length > 0) return val;
    }
    return fallback;
}

export default function BotsRosterPage() {
    const [query, setQuery] = useState('');
    const [selectedTag, setSelectedTag] = useState<string>('ALL');
    const [selectedId, setSelectedId] = useState<string>(JANITOR_BOTS[0]?.id ?? '');
    const [dossierTab, setDossierTab] = useState<'description' | 'opener' | 'notes'>('description');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const botParam = params.get('bot');
        if (!botParam) return;
        const exists = JANITOR_BOTS.some((b) => b.id === botParam);
        if (exists) setSelectedId(botParam);
    }, []);

    const allTags = useMemo(() => {
        const set = new Set<string>();
        for (const bot of JANITOR_BOTS) {
            if (Array.isArray(bot.tags)) {
                for (const t of bot.tags) {
                    if (typeof t === 'string' && t.trim()) set.add(t.toUpperCase());
                }
            }
        }
        return ['ALL', ...Array.from(set).slice(0, 6)];
    }, []);

    const filteredBots = useMemo(() => {
        const q = query.trim().toLowerCase();
        return JANITOR_BOTS.filter((bot) => {
            const matchesTag =
                selectedTag === 'ALL' ||
                (Array.isArray(bot.tags) &&
                    bot.tags.some((t) => String(t).toUpperCase() === selectedTag));

            if (!matchesTag) return false;
            if (!q) return true;

            const tagsStr = Array.isArray(bot.tags) ? bot.tags.join(' ').toLowerCase() : '';
            return (
                bot.name.toLowerCase().includes(q) ||
                bot.description.toLowerCase().includes(q) ||
                tagsStr.includes(q)
            );
        });
    }, [query, selectedTag]);

    const activeBot =
        filteredBots.find((b) => b.id === selectedId) ??
        JANITOR_BOTS.find((b) => b.id === selectedId) ??
        filteredBots[0] ??
        JANITOR_BOTS[0] ??
        null;

    const activeImage = activeBot ? getBotImage(activeBot) : '/bg-task-force.jpg';
    const activeUrl = activeBot ? getBotUrl(activeBot) : PROFILE_CONFIG.janitorProfileUrl;
    const activeCode = activeBot
        ? getBotTextField(activeBot, ['code', 'codename'], `UNIT // ${String(activeBot.id).toUpperCase()}`)
        : '';
    const activeBio = activeBot
        ? getBotTextField(
            activeBot,
            ['description', 'bio', 'summary'],
            'Full character dossier pending. Open on JanitorAI to view scenario details.'
        )
        : '';
    const activeOpener = activeBot
        ? getBotTextField(
            activeBot,
            ['openingScene', 'greeting', 'firstMessage'],
            'No opening scene recorded in local data. Launch on JanitorAI to read the full intro.'
        )
        : '';
    const activeNotes = activeBot
        ? getBotTextField(
            activeBot,
            ['scenarioNotes', 'notes', 'warnings'],
            '18+ roleplay character. Adjust generation temperature and memory notes inside JanitorAI for longer arcs.'
        )
        : '';

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(activeUrl);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            // Ignorar si el navegador bloquea el portapapeles
        }
    };

    return (
        <main className="page-slide-in-right flex min-h-dvh flex-col overflow-x-clip bg-[#050608] text-[#f0ede6]">

            {/* TOPBAR COMPACTO */}
            <header
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 50,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 18px',
                    background: 'rgba(5, 6, 8, 0.95)',
                    borderBottom: '1px solid rgba(235, 232, 225, 0.16)',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <SlideTransitionLink
                        href="/"
                        direction="left"
                        className="border border-[#ebe8e1]/25 bg-[#0b0d10] px-3 py-1 text-[10px] tracking-[0.22em] text-[#f0ede6] transition hover:-translate-x-0.5 hover:bg-[#f0ede6] hover:text-[#050608]"
                    >
                        ← HOME ARCHIVE
                    </SlideTransitionLink>
                    <span className="font-display text-base tracking-[0.14em] text-[#f0ede6]">
                        {PROFILE_CONFIG.brandMain}
                        <span className="ml-1 text-[#a8a6a0]">{PROFILE_CONFIG.brandAccent}</span>
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-3.5">
                    <SlideTransitionLink
                        href="/art"
                        direction="left"
                        className="text-[10px] tracking-[0.22em] text-[#a8a6a0] transition hover:text-[#f0ede6]"
                    >
                        ART
                    </SlideTransitionLink>
                    <SlideTransitionLink
                        href="/writing"
                        direction="right"
                        className="text-[10px] tracking-[0.22em] text-[#a8a6a0] transition hover:text-[#f0ede6]"
                    >
                        WRITING
                    </SlideTransitionLink>
                    <a
                        href={PROFILE_CONFIG.janitorProfileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border border-[#8a1c24] bg-[#8a1c24]/20 px-3 py-1 text-[10px] tracking-[0.2em] text-[#f0ede6] transition hover:bg-[#8a1c24]"
                    >
                        JANITOR PROFILE ↗
                    </a>
                </div>
            </header>

            {/* ESCENARIO DEDICADO A LO LARGO DEL VIEWPORT */}
            <section
                className="flex flex-1 w-full px-3 py-3 md:px-4 md:py-4"
                style={{
                    background:
                        'radial-gradient(circle at 72% 45%, rgba(138, 28, 36, 0.22) 0%, rgba(12, 16, 22, 0.94) 55%, #050608 100%)',
                }}
            >
                <div className="grid w-full flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
                    {/* IZQUIERDA: ROSTER MATRIX ESTIRADO */}
                    <aside className="flex h-full flex-col justify-between gap-4 border border-[#ebe8e1]/15 bg-[#090b0f]/92 p-4 backdrop-blur-md lg:col-span-4">
                        <div className="flex min-h-0 flex-1 flex-col">
                            <div className="flex items-center justify-between gap-2">
                                <h1 className="font-display text-xl tracking-[0.12em] text-[#f0ede6] uppercase">
                                    CREATE ROSTER
                                </h1>
                                <span className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                    {filteredBots.length} / {JANITOR_BOTS.length}
                                </span>
                            </div>

                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search character, lore or tag..."
                                className="mt-3 w-full border border-[#ebe8e1]/20 bg-[#050608] px-3 py-1.5 text-xs text-[#f0ede6] placeholder:text-[#a8a6a0]/65 focus:border-[#e0525e] focus:outline-none"
                            />

                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {allTags.map((tag) => {
                                    const active = selectedTag === tag;
                                    return (
                                        <button
                                            key={tag}
                                            type="button"
                                            onClick={() => setSelectedTag(tag)}
                                            className={`px-2 py-0.5 text-[9px] tracking-[0.18em] transition ${active
                                                    ? 'bg-[#8a1c24] font-semibold text-white'
                                                    : 'border border-[#ebe8e1]/15 bg-[#050608] text-[#a8a6a0] hover:border-[#ebe8e1]/40 hover:text-[#f0ede6]'
                                                }`}
                                        >
                                            {tag}
                                        </button>
                                    );
                                })}
                            </div>

                            {filteredBots.length === 0 ? (
                                <div className="mt-4 flex flex-1 items-center justify-center border border-[#ebe8e1]/15 bg-[#050608] p-6 text-center text-xs tracking-[0.2em] text-[#a8a6a0]">
                                    NO BOTS MATCH THIS FILTER.
                                </div>
                            ) : (
                                <div className="mt-4 grid flex-1 auto-rows-max grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                                    {filteredBots.map((bot) => {
                                        const isSelected = activeBot?.id === bot.id;
                                        return (
                                            <button
                                                key={bot.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedId(bot.id);
                                                    setDossierTab('description');
                                                }}
                                                title={bot.name}
                                                className={`group relative aspect-[3/4] overflow-hidden border transition ${isSelected
                                                        ? 'border-[#e0525e] ring-2 ring-[#e0525e]'
                                                        : 'border-[#ebe8e1]/15 opacity-75 hover:border-[#ebe8e1]/50 hover:opacity-100'
                                                    }`}
                                            >
                                                <img
                                                    src={getBotImage(bot)}
                                                    alt={bot.name}
                                                    className="h-full w-full object-cover object-[center_18%] transition duration-300 group-hover:scale-105"
                                                />
                                                <span className="absolute inset-x-0 bottom-0 truncate bg-[#050608]/88 px-1 py-0.5 text-[8.5px] font-semibold tracking-[0.12em] text-[#f0ede6] uppercase">
                                                    {bot.name}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {activeBot && (
                            <div className="space-y-1.5 border-t border-[#ebe8e1]/15 pt-3">
                                <a
                                    href={activeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="tactical-btn-crimson flex w-full items-center justify-center gap-2 border border-[#ebe8e1]/45 bg-[#0b0d10] py-2.5 font-display text-xl tracking-[0.16em] text-[#f0ede6] uppercase transition hover:bg-[#8a1c24] hover:text-white"
                                >
                                    <span>PLAY ON JANITOR</span>
                                    <span className="text-base">↗</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={handleCopyLink}
                                    className="w-full border border-[#ebe8e1]/15 bg-[#050608] py-1.5 text-[9.5px] tracking-[0.22em] text-[#a8a6a0] transition hover:border-[#ebe8e1]/40 hover:text-[#f0ede6]"
                                >
                                    {copied ? 'LINK COPIED ✓' : 'COPY CHARACTER URL'}
                                </button>
                            </div>
                        )}
                    </aside>

                    {/* DERECHA: RETRATO + FICHA COMPLETA ESTIRADOS */}
                    {activeBot && (
                        <div className="relative flex h-full flex-col overflow-hidden border border-[#ebe8e1]/15 bg-[#090b0f]/80 p-4 md:p-5 lg:col-span-8">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0 right-0 h-[85%] w-[64%] bg-[#8a1c24]/30"
                                style={{
                                    clipPath: 'polygon(28% 0, 100% 0, 100% 100%, 0 82%)',
                                }}
                            />

                            <div
                                key={activeBot.id}
                                className="tab-panel-enter relative z-10 grid h-full flex-1 grid-cols-1 items-stretch gap-6 md:grid-cols-12"
                            >
                                {/* Retrato ocupa todo el alto de la tarjeta */}
                                <div className="relative flex md:col-span-5">
                                    <div className="relative h-full min-h-[420px] w-full overflow-hidden border border-[#ebe8e1]/20 bg-[#050608] shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
                                        <img
                                            src={activeImage}
                                            alt={activeBot.name}
                                            className="h-full w-full object-cover object-[center_16%]"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-0"
                                            style={{
                                                background:
                                                    'linear-gradient(180deg, transparent 58%, rgba(5,6,8,0.92) 100%)',
                                            }}
                                        />
                                        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-[10px] tracking-[0.22em] text-[#f0ede6]/85">
                                            <span>{activeCode}</span>
                                            <span className="bg-[#8a1c24] px-2 py-0.5 text-[9px] font-semibold text-white">
                                                18+
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Ficha lateral ocupa todo el alto y expande el bloque de bio */}
                                <div className="flex flex-col justify-between md:col-span-7">
                                    <div>
                                        <p className="text-[10px] tracking-[0.32em] text-[#e0525e]">
                                            {activeCode}
                                        </p>
                                        <h2 className="font-display mt-1 text-[clamp(42px,5.6vw,74px)] leading-[0.88] tracking-[0.04em] text-[#f0ede6] uppercase drop-shadow-[0_12px_32px_rgba(0,0,0,0.95)]">
                                            {activeBot.name}
                                        </h2>

                                        {Array.isArray(activeBot.tags) && activeBot.tags.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-1.5">
                                                {activeBot.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="bg-[#8a1c24] px-2.5 py-0.5 text-[9.5px] font-bold tracking-[0.2em] text-white uppercase"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="mt-4 flex flex-wrap gap-2 border-b border-[#ebe8e1]/15 pb-2.5">
                                            {(
                                                [
                                                    { id: 'description', label: 'FULL BIO', icon: '◈' },
                                                    { id: 'opener', label: 'OPENING', icon: '▶' },
                                                    { id: 'notes', label: 'NOTES', icon: '⚑' },
                                                ] as const
                                            ).map((tab) => (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    onClick={() => setDossierTab(tab.id)}
                                                    className={`flex items-center gap-1.5 border px-3 py-1.5 text-[10px] tracking-[0.2em] transition ${dossierTab === tab.id
                                                            ? 'border-[#e0525e] bg-[#8a1c24]/25 text-white'
                                                            : 'border-[#ebe8e1]/15 bg-[#050608]/80 text-[#a8a6a0] hover:text-[#f0ede6]'
                                                        }`}
                                                >
                                                    <span>{tab.icon}</span>
                                                    <span>{tab.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Caja de texto expandible a lo largo */}
                                    <div className="my-3 flex-1 overflow-y-auto border border-[#ebe8e1]/15 bg-[#050608]/88 p-4 text-sm leading-relaxed text-[#f0ede6]/88">
                                        {dossierTab === 'description' && (
                                            <p className="whitespace-pre-line">{activeBio}</p>
                                        )}
                                        {dossierTab === 'opener' && (
                                            <p className="font-serif-editorial italic whitespace-pre-line">
                                                “{activeOpener}”
                                            </p>
                                        )}
                                        {dossierTab === 'notes' && (
                                            <p className="whitespace-pre-line text-[#c8c5be]">{activeNotes}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 pt-1">
                                        <a
                                            href={activeUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="tactical-btn-crimson bg-[#9e1f29] px-5 py-2.5 text-[10.5px] font-bold tracking-[0.24em] text-white"
                                        >
                                            OPEN CHAT ON JANITORAI ↗
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}