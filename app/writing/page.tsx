'use client';

import { useEffect, useState } from 'react';
import ScrollReveal from '@/components/ScrollReveal';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { PROFILE_CONFIG } from '@/src/data/portfolioData';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface WritingProject {
    id: string;
    slug: string;
    title: string;
    format: string;
    fandom_or_tag: string | null;
    synopsis: string;
    cover_url: string | null;
    status: string;
    rating: string | null;
    chapter_count?: number;
}

const FORMAT_FILTERS = ['ALL', 'ORIGINAL BOOK', 'FANFIC', 'ANTHOLOGY'] as const;

export default function WritingCatalogPage() {
    const [projects, setProjects] = useState<WritingProject[]>([]);
    const [filter, setFilter] = useState<(typeof FORMAT_FILTERS)[number]>('ALL');
    const [featuredIndex, setFeaturedIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            if (!isSupabaseConfigured || !supabase) {
                setLoading(false);
                return;
            }

            const { data: projectRows } = await supabase
                .from('writing_projects')
                .select('*')
                .eq('published', true)
                .order('created_at', { ascending: false });

            const { data: chapterRows } = await supabase
                .from('chapters')
                .select('project_id')
                .eq('published', true);

            const counts: Record<string, number> = {};
            for (const row of chapterRows ?? []) {
                if (row.project_id) {
                    counts[row.project_id] = (counts[row.project_id] ?? 0) + 1;
                }
            }

            setProjects(
                (projectRows ?? []).map((p) => ({
                    ...p,
                    chapter_count: counts[p.id] ?? 0,
                }))
            );
            setLoading(false);
        }

        load();
    }, []);

    useEffect(() => {
        if (projects.length <= 1) return;
        const timer = window.setInterval(() => {
            setFeaturedIndex((prev) => (prev + 1) % Math.min(projects.length, 4));
        }, 6500);
        return () => window.clearInterval(timer);
    }, [projects.length]);

    const featuredPool = projects.slice(0, 4);
    const safeFeaturedIdx =
        featuredPool.length > 0 ? featuredIndex % featuredPool.length : 0;
    const featuredProject = featuredPool[safeFeaturedIdx] ?? null;

    const visibleProjects =
        filter === 'ALL'
            ? projects
            : projects.filter((p) => p.format.toUpperCase() === filter);

    const primaryGrid = visibleProjects.slice(0, 6);
    const secondaryRow = visibleProjects.slice(6, 9);
    const spotlightProject = projects[0] ?? null;

    return (
        <main className="page-slide-in-right min-h-screen overflow-x-clip bg-[#050608] text-[#f0ede6]">

            {/* TOPBAR LIMPIO (sin filtros) */}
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
                    background: 'rgba(5, 6, 8, 0.95)',
                    borderBottom: '1px solid rgba(235, 232, 225, 0.16)',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <SlideTransitionLink
                        href="/"
                        direction="left"
                        className="font-display text-lg tracking-[0.14em] text-[#f0ede6] transition hover:opacity-80"
                    >
                        {PROFILE_CONFIG.brandMain}
                        <span className="ml-1 text-[#a8a6a0]">{PROFILE_CONFIG.brandAccent}</span>
                    </SlideTransitionLink>
                    <span className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
            // FICTION &amp; ARCHIVE
                    </span>
                </div>

                <SlideTransitionLink
                    href="/"
                    direction="left"
                    className="border border-[#ebe8e1]/30 bg-[#0b0d10] px-4 py-1.5 text-[10px] tracking-[0.22em] text-[#f0ede6] transition hover:-translate-x-0.5 hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                >
                    ← HOME ARCHIVE
                </SlideTransitionLink>
            </header>

            {/* 1. HERO DESTACADO */}
            {!loading && featuredProject && (
                <section
                    style={{
                        position: 'relative',
                        width: '100%',
                        height: 'min(65vh, 540px)',
                        minHeight: 460,
                        overflow: 'clip',
                        display: 'flex',
                        alignItems: 'flex-end',
                        padding: '32px 28px',
                        borderBottom: '1px solid rgba(235,232,225,0.15)',
                    }}
                >
                    <div
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            inset: 0,
                            overflow: 'hidden',
                            pointerEvents: 'none',
                        }}
                    >
                        <img
                            key={featuredProject.id}
                            src={featuredProject.cover_url || '/bg-task-force.jpg'}
                            alt={featuredProject.title}
                            className="writing-hero-kenburns"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                objectPosition: 'center 24%',
                                display: 'block',
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                background:
                                    'linear-gradient(90deg, rgba(5,6,8,0.92) 0%, rgba(5,6,8,0.52) 52%, rgba(5,6,8,0.18) 100%), linear-gradient(180deg, rgba(5,6,8,0.35) 0%, transparent 30%, #050608 100%)',
                            }}
                        />
                    </div>

                    <div
                        style={{
                            position: 'relative',
                            zIndex: 2,
                            width: '100%',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'flex-end',
                            justifyContent: 'space-between',
                            gap: 20,
                        }}
                    >
                        <div
                            key={`card-${featuredProject.id}`}
                            className="tab-panel-enter"
                            style={{
                                maxWidth: 540,
                                padding: 28,
                                background: 'rgba(11, 13, 16, 0.92)',
                                border: '1px solid rgba(235, 232, 225, 0.18)',
                                backdropFilter: 'blur(8px)',
                                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8)',
                            }}
                        >
                            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                                <span
                                    style={{
                                        background: '#8a1c24',
                                        color: '#fff',
                                        padding: '3px 10px',
                                        fontSize: 9.5,
                                        letterSpacing: '0.2em',
                                        fontWeight: 600,
                                    }}
                                >
                                    LATEST RELEASE // {featuredProject.format}
                                </span>
                                {featuredProject.rating && (
                                    <span
                                        style={{
                                            border: '1px solid rgba(235,232,225,0.28)',
                                            color: '#a8a6a0',
                                            padding: '3px 8px',
                                            fontSize: 9.5,
                                            letterSpacing: '0.18em',
                                        }}
                                    >
                                        {featuredProject.rating}
                                    </span>
                                )}
                            </div>

                            <h1 className="font-serif-editorial text-2xl font-bold text-[#f0ede6] md:text-4xl">
                                {featuredProject.title}
                            </h1>
                            {featuredProject.fandom_or_tag && (
                                <p className="mt-1 text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                    {featuredProject.fandom_or_tag}
                                </p>
                            )}
                            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#f0ede6]/85 md:text-sm">
                                {featuredProject.synopsis}
                            </p>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 20 }}>
                                <SlideTransitionLink
                                    href={`/writing/${featuredProject.slug}`}
                                    direction="right"
                                    className="tactical-btn-crimson bg-[#8a1c24] px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] text-white"
                                >
                                    READ STORY →
                                </SlideTransitionLink>
                                <span className="text-[10px] tracking-[0.22em] text-[#a8a6a0]">
                                    {featuredProject.chapter_count ?? 0} CHAPTERS
                                </span>
                            </div>
                        </div>

                        {featuredPool.length > 1 && (
                            <div style={{ display: 'flex', gap: 8 }}>
                                {featuredPool.map((item, idx) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setFeaturedIndex(idx)}
                                        style={{
                                            width: idx === safeFeaturedIdx ? 40 : 16,
                                            height: 8,
                                            background:
                                                idx === safeFeaturedIdx ? '#8a1c24' : 'rgba(235,232,225,0.3)',
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* 2. GRID DE PROYECTOS */}
            <section style={{ width: '100%', padding: '40px 24px' }}>
                {!isSupabaseConfigured ? (
                    <div className="border border-[#8a1c24] bg-[#0b0d10] p-6 text-sm text-[#f0ede6]">
                        Configura Supabase en <code className="text-[#a8a6a0]">.env.local</code>.
                    </div>
                ) : loading ? (
                    <p className="py-16 text-center text-xs tracking-[0.28em] text-[#a8a6a0]">
                        LOADING ARCHIVE...
                    </p>
                ) : visibleProjects.length === 0 ? (
                    <div className="border border-[#ebe8e1]/15 bg-[#0b0d10] p-10 text-center text-xs tracking-[0.24em] text-[#a8a6a0]">
                        NO STORIES IN THIS CATEGORY YET.
                    </div>
                ) : (
                    <>
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'flex-end',
                                justifyContent: 'space-between',
                                gap: 16,
                                borderBottom: '1px solid rgba(235,232,225,0.15)',
                                paddingBottom: 14,
                                marginBottom: 24,
                            }}
                        >
                            <div>
                                <p className="text-[10px] tracking-[0.28em] text-[#a8a6a0]">
                                    01 // ACTIVE SERIES &amp; BOOKS
                                </p>
                                <h2 className="font-serif-editorial mt-1 text-2xl font-bold text-[#f0ede6]">
                                    Published Works
                                </h2>
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                                {FORMAT_FILTERS.map((fmt) => (
                                    <button
                                        key={fmt}
                                        onClick={() => setFilter(fmt)}
                                        style={{
                                            padding: '6px 12px',
                                            fontSize: 10,
                                            letterSpacing: '0.2em',
                                            background: filter === fmt ? '#8a1c24' : '#0b0d10',
                                            color: filter === fmt ? '#ffffff' : '#a8a6a0',
                                            border:
                                                filter === fmt
                                                    ? '1px solid #8a1c24'
                                                    : '1px solid rgba(235,232,225,0.18)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        {fmt}
                                    </button>
                                ))}
                                <span className="ml-2 text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                    {visibleProjects.length} TITLES
                                </span>
                            </div>
                        </div>

                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
                                gap: 24,
                            }}
                        >
                            {primaryGrid.map((project, idx) => (
                                <ScrollReveal key={project.id} delayMs={idx * 50}>
                                    <SlideTransitionLink
                                        href={`/writing/${project.slug}`}
                                        direction="right"
                                        className="writing-card"
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            height: '100%',
                                            background: '#0b0d10',
                                            border: '1px solid rgba(235,232,225,0.16)',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div
                                            style={{
                                                position: 'relative',
                                                width: '100%',
                                                height: 220,
                                                overflow: 'hidden',
                                                background: '#050608',
                                            }}
                                        >
                                            <img
                                                src={project.cover_url || '/bg-task-force.jpg'}
                                                alt={project.title}
                                                className="writing-card-img"
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover',
                                                    objectPosition: 'center 24%',
                                                    display: 'block',
                                                }}
                                            />
                                            <span
                                                style={{
                                                    position: 'absolute',
                                                    bottom: 12,
                                                    left: 12,
                                                    background: '#8a1c24',
                                                    color: '#fff',
                                                    padding: '3px 10px',
                                                    fontSize: 9,
                                                    letterSpacing: '0.2em',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {project.format}
                                            </span>
                                            {project.rating && (
                                                <span
                                                    style={{
                                                        position: 'absolute',
                                                        top: 12,
                                                        right: 12,
                                                        background: 'rgba(5,6,8,0.88)',
                                                        border: '1px solid rgba(235,232,225,0.25)',
                                                        color: '#f0ede6',
                                                        padding: '3px 8px',
                                                        fontSize: 9,
                                                        letterSpacing: '0.16em',
                                                    }}
                                                >
                                                    {project.rating}
                                                </span>
                                            )}
                                        </div>

                                        <div
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'space-between',
                                                flex: 1,
                                                padding: 20,
                                            }}
                                        >
                                            <div>
                                                <h3 className="font-display text-xl tracking-[0.06em] text-[#f0ede6]">
                                                    {project.title}
                                                </h3>
                                                {project.fandom_or_tag && (
                                                    <p className="mt-0.5 text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                                        {project.fandom_or_tag}
                                                    </p>
                                                )}
                                                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#a8a6a0]">
                                                    {project.synopsis}
                                                </p>
                                            </div>

                                            <div
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    marginTop: 16,
                                                    paddingTop: 12,
                                                    borderTop: '1px solid rgba(235,232,225,0.1)',
                                                    fontSize: 10,
                                                    letterSpacing: '0.2em',
                                                    color: '#a8a6a0',
                                                }}
                                            >
                                                <span>
                                                    {project.status} // {project.chapter_count ?? 0} CH.
                                                </span>
                                                <span className="writing-card-cta" style={{ color: '#f0ede6' }}>
                                                    READ →
                                                </span>
                                            </div>
                                        </div>
                                    </SlideTransitionLink>
                                </ScrollReveal>
                            ))}
                        </div>

                        {secondaryRow.length > 0 && (
                            <div style={{ marginTop: 48 }}>
                                <h2 className="font-serif-editorial mb-5 text-2xl font-bold text-[#f0ede6]">
                                    More Stories
                                </h2>
                                <div
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                                        gap: 20,
                                    }}
                                >
                                    {secondaryRow.map((project) => (
                                        <SlideTransitionLink
                                            key={project.id}
                                            href={`/writing/${project.slug}`}
                                            direction="right"
                                            className="writing-card"
                                            style={{
                                                background: '#0b0d10',
                                                border: '1px solid rgba(235,232,225,0.16)',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <div style={{ width: '100%', height: 180, overflow: 'hidden' }}>
                                                <img
                                                    src={project.cover_url || '/bg-task-force.jpg'}
                                                    alt={project.title}
                                                    className="writing-card-img"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover',
                                                        display: 'block',
                                                    }}
                                                />
                                            </div>
                                            <div style={{ padding: 16 }}>
                                                <h3 className="font-display text-lg text-[#f0ede6]">
                                                    {project.title}
                                                </h3>
                                                <p className="mt-1 line-clamp-2 text-xs text-[#a8a6a0]">
                                                    {project.synopsis}
                                                </p>
                                            </div>
                                        </SlideTransitionLink>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </section>

            {/* 3. BANNER INFERIOR GEOMÉTRICO */}
            {!loading && spotlightProject && (
                <ScrollReveal>
                    <section
                        style={{
                            position: 'relative',
                            overflow: 'hidden',
                            borderTop: '1px solid rgba(235,232,225,0.15)',
                            background: '#090b0f',
                            padding: '48px 24px',
                        }}
                    >
                        <div
                            aria-hidden="true"
                            style={{
                                position: 'absolute',
                                inset: 0,
                                opacity: 0.3,
                                pointerEvents: 'none',
                                backgroundImage:
                                    'linear-gradient(135deg, #12161f 25%, transparent 25%), linear-gradient(225deg, #12161f 25%, transparent 25%), linear-gradient(45deg, #12161f 25%, transparent 25%), linear-gradient(315deg, #12161f 25%, #07080b 25%)',
                                backgroundPosition: '24px 0, 24px 0, 0 0, 0 0',
                                backgroundSize: '48px 48px',
                            }}
                        />

                        <div
                            style={{
                                position: 'relative',
                                zIndex: 2,
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                gap: 32,
                                alignItems: 'start',
                            }}
                        >
                            <div>
                                <p className="text-[10px] tracking-[0.3em] text-[#8a1c24]">
                                    ARCHIVE INDEX // UNIVERSES
                                </p>
                                <h2 className="font-serif-editorial mt-2 text-2xl font-bold text-[#f0ede6]">
                                    Explore Original Worlds &amp; Tactical Fanfiction
                                </h2>
                                <p className="mt-3 text-xs leading-relaxed text-[#a8a6a0]">
                                    Select any series to read chapter by chapter, check content warnings, and
                                    discuss plot twists directly with the author.
                                </p>

                                <div
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr 1fr',
                                        gap: 20,
                                        marginTop: 24,
                                        paddingTop: 20,
                                        borderTop: '1px solid rgba(235,232,225,0.15)',
                                    }}
                                >
                                    <div>
                                        <p className="text-xs font-semibold tracking-[0.14em] text-[#f0ede6]">
                                            ORIGINAL BOOKS
                                        </p>
                                        <p className="mt-1 text-[11px] leading-relaxed text-[#a8a6a0]">
                                            Gothic suspense, slow-burn tension &amp; dark fantasy lore.
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold tracking-[0.14em] text-[#f0ede6]">
                                            FANFICTION
                                        </p>
                                        <p className="mt-1 text-[11px] leading-relaxed text-[#a8a6a0]">
                                            Task Force 141, KorTac dossiers &amp; canon-divergence arcs.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {projects.slice(0, 4).map((item) => (
                                    <SlideTransitionLink
                                        key={item.id}
                                        href={`/writing/${item.slug}`}
                                        direction="right"
                                        className="writing-row-item"
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 12,
                                            padding: 10,
                                            background: 'rgba(5,6,8,0.85)',
                                            border: '1px solid rgba(235,232,225,0.14)',
                                        }}
                                    >
                                        <img
                                            src={item.cover_url || '/bg-task-force.jpg'}
                                            alt={item.title}
                                            style={{
                                                width: 52,
                                                height: 52,
                                                objectFit: 'cover',
                                                flexShrink: 0,
                                                display: 'block',
                                            }}
                                        />
                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <p className="truncate text-xs font-semibold text-[#f0ede6]">
                                                {item.title}
                                            </p>
                                            <p className="truncate text-[10px] tracking-[0.16em] text-[#a8a6a0]">
                                                {item.format} // {item.chapter_count ?? 0} CHAPTERS
                                            </p>
                                        </div>
                                    </SlideTransitionLink>
                                ))}
                            </div>

                            <div
                                className="writing-card"
                                style={{
                                    background: '#0b0d10',
                                    border: '1px solid rgba(235,232,225,0.2)',
                                    overflow: 'hidden',
                                }}
                            >
                                <div style={{ position: 'relative', width: '100%', height: 180, overflow: 'hidden' }}>
                                    <img
                                        src={spotlightProject.cover_url || '/bg-task-force.jpg'}
                                        alt={spotlightProject.title}
                                        className="writing-card-img"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            display: 'block',
                                        }}
                                    />
                                    <span
                                        style={{
                                            position: 'absolute',
                                            bottom: 10,
                                            left: 10,
                                            background: '#8a1c24',
                                            color: '#fff',
                                            padding: '3px 8px',
                                            fontSize: 9,
                                            letterSpacing: '0.2em',
                                            fontWeight: 600,
                                        }}
                                    >
                                        SPOTLIGHT
                                    </span>
                                </div>
                                <div style={{ padding: 18 }}>
                                    <h3 className="font-serif-editorial text-base font-bold text-[#f0ede6]">
                                        {spotlightProject.title}
                                    </h3>
                                    <p className="mt-1.5 line-clamp-2 text-xs text-[#a8a6a0]">
                                        {spotlightProject.synopsis}
                                    </p>
                                    <SlideTransitionLink
                                        href={`/writing/${spotlightProject.slug}`}
                                        direction="right"
                                        className="tactical-btn-crimson mt-4 block w-full bg-[#8a1c24] py-2.5 text-center text-[10px] font-semibold tracking-[0.24em] text-white"
                                    >
                                        START READING
                                    </SlideTransitionLink>
                                </div>
                            </div>
                        </div>
                    </section>
                </ScrollReveal>
            )}
        </main>
    );
}