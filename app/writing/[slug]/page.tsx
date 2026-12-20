'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { PROFILE_CONFIG } from '@/src/data/portfolioData';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface ProjectMeta {
    id: string;
    slug: string;
    title: string;
    format: string;
    fandom_or_tag: string | null;
    synopsis: string;
    cover_url: string | null;
    status: string;
    rating: string | null;
}

interface Chapter {
    id: string;
    slug: string;
    chapter_number: number;
    title: string;
    summary: string | null;
    content: string;
    content_warning: string | null;
    likes_count: number;
}

interface ChapterComment {
    id: string;
    chapter_id: string;
    author_name: string;
    body: string;
    created_at: string;
}

export default function ProjectReaderPage() {
    const params = useParams<{ slug: string }>();
    const slug = params?.slug;

    const [project, setProject] = useState<ProjectMeta | null>(null);
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);
    const [comments, setComments] = useState<ChapterComment[]>([]);
    const [loading, setLoading] = useState(true);

    const [showAaMenu, setShowAaMenu] = useState(false);
    const [showChapterDrawer, setShowChapterDrawer] = useState(false);
    const [fontSize, setFontSize] = useState(17);
    const [readerFont, setReaderFont] = useState<'serif' | 'sans'>('serif');
    const [readerWidth, setReaderWidth] = useState<'normal' | 'wide'>('normal');

    const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
    const [liking, setLiking] = useState(false);

    const [authorName, setAuthorName] = useState('');
    const [commentBody, setCommentBody] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('spectral_liked_chapters');
            if (saved) setLikedIds(JSON.parse(saved));
        } catch {
            // Ignorar errores de storage
        }
    }, []);

    useEffect(() => {
        async function loadProjectAndChapters() {
            if (!slug || !isSupabaseConfigured || !supabase) {
                setLoading(false);
                return;
            }

            const { data: proj } = await supabase
                .from('writing_projects')
                .select('id, slug, title, format, fandom_or_tag, synopsis, cover_url, status, rating')
                .eq('slug', slug)
                .eq('published', true)
                .single();

            if (!proj) {
                setLoading(false);
                return;
            }

            setProject(proj);

            const { data: chs } = await supabase
                .from('chapters')
                .select('id, slug, chapter_number, title, summary, content, content_warning, likes_count')
                .eq('project_id', proj.id)
                .eq('published', true)
                .order('chapter_number', { ascending: true });

            const list = chs ?? [];
            setChapters(list);
            setActiveChapter(list[0] ?? null);
            setLoading(false);
        }

        loadProjectAndChapters();
    }, [slug]);

    useEffect(() => {
        async function loadComments() {
            if (!activeChapter || !supabase) return;
            const { data } = await supabase
                .from('chapter_comments')
                .select('*')
                .eq('chapter_id', activeChapter.id)
                .order('created_at', { ascending: false });
            setComments(data ?? []);
        }
        loadComments();
    }, [activeChapter]);

    const activeIndex = useMemo(() => {
        if (!activeChapter) return -1;
        return chapters.findIndex((c) => c.id === activeChapter.id);
    }, [activeChapter, chapters]);

    const nextChapter = activeIndex >= 0 ? chapters[activeIndex + 1] ?? null : null;

    const selectChapter = (ch: Chapter) => {
        setActiveChapter(ch);
        setShowChapterDrawer(false);
        window.scrollTo({ top: 340, behavior: 'smooth' });
    };

    async function handleLike() {
        if (!activeChapter || !supabase || liking || likedIds[activeChapter.id]) return;
        setLiking(true);

        const { data, error } = await supabase.rpc('increment_chapter_likes', {
            target_chapter_id: activeChapter.id,
        });

        if (!error && typeof data === 'number') {
            const updated = { ...activeChapter, likes_count: data };
            setActiveChapter(updated);
            setChapters((prev) => prev.map((c) => (c.id === activeChapter.id ? updated : c)));
            const next = { ...likedIds, [activeChapter.id]: true };
            setLikedIds(next);
            try {
                localStorage.setItem('spectral_liked_chapters', JSON.stringify(next));
            } catch {
                // Ignorar
            }
        }
        setLiking(false);
    }

    async function handleComment(e: React.FormEvent) {
        e.preventDefault();
        if (!activeChapter || !supabase || submitting) return;

        const cleanName = authorName.trim();
        const cleanBody = commentBody.trim();
        if (cleanName.length < 2 || cleanBody.length < 2) {
            setFeedback('Escribe un alias y un comentario.');
            return;
        }

        setSubmitting(true);
        setFeedback(null);

        const { data, error } = await supabase
            .from('chapter_comments')
            .insert({
                chapter_id: activeChapter.id,
                author_name: cleanName,
                body: cleanBody,
            })
            .select()
            .single();

        if (error) {
            setFeedback('No se pudo guardar el comentario.');
        } else if (data) {
            setComments((prev) => [data, ...prev]);
            setCommentBody('');
            setFeedback('Comentario publicado.');
        }
        setSubmitting(false);
    }

    const coverSrc = project?.cover_url || '/bg-task-force.jpg';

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
                    background: 'rgba(5, 6, 8, 0.95)',
                    borderBottom: '1px solid rgba(235, 232, 225, 0.16)',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <SlideTransitionLink
                        href="/writing"
                        direction="left"
                        className="border border-[#ebe8e1]/25 bg-[#0b0d10] px-3.5 py-1.5 text-[10px] tracking-[0.22em] text-[#f0ede6] transition hover:-translate-x-0.5 hover:bg-[#f0ede6] hover:text-[#050608]"
                    >
                        ← ALL STORIES
                    </SlideTransitionLink>
                    <span className="font-display hidden text-base tracking-[0.14em] text-[#f0ede6] sm:inline">
                        {PROFILE_CONFIG.brandMain}
                        <span className="ml-1 text-[#a8a6a0]">{PROFILE_CONFIG.brandAccent}</span>
                    </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                        type="button"
                        onClick={() => setShowChapterDrawer((prev) => !prev)}
                        className="border border-[#ebe8e1]/25 bg-[#0b0d10] px-3.5 py-1.5 text-[10px] tracking-[0.2em] text-[#f0ede6] transition hover:border-[#8a1c24]"
                    >
                        CHAPTERS ({chapters.length})
                    </button>
                    <SlideTransitionLink
                        href="/"
                        direction="left"
                        className="text-[10px] tracking-[0.22em] text-[#a8a6a0] transition hover:text-[#f0ede6]"
                    >
                        HOME
                    </SlideTransitionLink>
                </div>
            </header>

            {loading ? (
                <p className="py-20 text-center text-xs tracking-[0.28em] text-[#a8a6a0]">
                    LOADING STORY...
                </p>
            ) : !project ? (
                <div className="mx-auto my-16 max-w-xl border border-[#ebe8e1]/20 bg-[#0b0d10] p-8 text-center text-xs tracking-[0.24em] text-[#a8a6a0]">
                    PROJECT NOT FOUND.
                </div>
            ) : (
                <>
                    {/* 1. CABECERA PANORÁMICA DEL LIBRO */}
                    <section
                        style={{
                            position: 'relative',
                            width: '100%',
                            minHeight: 280,
                            overflow: 'clip',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '44px 28px',
                            borderBottom: '1px solid rgba(235,232,225,0.14)',
                        }}
                    >
                        <img
                            src={coverSrc}
                            alt={project.title}
                            style={{
                                position: 'absolute',
                                inset: 0,
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                objectPosition: 'center 25%',
                                filter: 'blur(4px) brightness(0.45) saturate(0.8)',
                                transform: 'scale(1.06)',
                                pointerEvents: 'none',
                            }}
                        />
                        <div
                            aria-hidden="true"
                            style={{
                                position: 'absolute',
                                inset: 0,
                                background:
                                    'linear-gradient(90deg, rgba(5,6,8,0.92) 0%, rgba(5,6,8,0.68) 55%, rgba(5,6,8,0.35) 100%)',
                                pointerEvents: 'none',
                            }}
                        />

                        <div style={{ position: 'relative', zIndex: 2, maxWidth: 720 }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                                <span className="bg-[#8a1c24] px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.22em] text-white uppercase">
                                    {project.format}
                                </span>
                                <span className="border border-[#ebe8e1]/25 bg-[#050608]/75 px-2.5 py-0.5 text-[9.5px] tracking-[0.2em] text-[#a8a6a0]">
                                    {project.status}
                                </span>
                                {project.rating && (
                                    <span className="border border-[#ebe8e1]/25 bg-[#050608]/75 px-2 py-0.5 text-[9.5px] tracking-[0.2em] text-[#f0ede6]">
                                        {project.rating}
                                    </span>
                                )}
                            </div>

                            <h1 className="font-serif-editorial text-3xl font-bold tracking-[0.05em] text-[#f0ede6] md:text-5xl">
                                {project.title}
                            </h1>
                            <p className="mt-1.5 text-xs tracking-[0.22em] text-[#a8a6a0] uppercase">
                                {PROFILE_CONFIG.brandMain}
                                {PROFILE_CONFIG.brandAccent}
                                {project.fandom_or_tag ? ` // ${project.fandom_or_tag}` : ''}
                            </p>
                            <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[#f0ede6]/80 md:text-sm">
                                {project.synopsis}
                            </p>
                        </div>
                    </section>

                    {/* 2. FRANJA DIVIDIDA DE ESTADO Y NAVEGACIÓN */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            borderBottom: '1px solid rgba(235,232,225,0.14)',
                            background: '#0b0d10',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '14px 24px',
                                borderRight: '1px solid rgba(235,232,225,0.12)',
                            }}
                        >
                            <span className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                ACTIVE CHAPTER
                            </span>
                            <span className="text-xs font-semibold tracking-[0.18em] text-[#f0ede6]">
                                {activeChapter
                                    ? `CH. ${String(activeChapter.chapter_number).padStart(2, '0')} — ${activeChapter.title}`
                                    : 'NO CHAPTERS'}
                            </span>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '14px 24px',
                                background: '#090b0f',
                            }}
                        >
                            <span className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                READING PROGRESS
                            </span>
                            <span className="text-xs tracking-[0.2em] text-[#f0ede6]">
                                {activeIndex >= 0 ? `${activeIndex + 1} / ${chapters.length}` : '0 / 0'}
                            </span>
                        </div>
                    </div>

                    {/* DRAWER DESPLEGABLE DE CAPÍTULOS */}
                    {showChapterDrawer && (
                        <div className="border-b border-[#ebe8e1]/15 bg-[#090b0f] px-6 py-5">
                            <div className="mb-3 flex items-center justify-between">
                                <p className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                    TABLE OF CONTENTS
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setShowChapterDrawer(false)}
                                    className="text-[10px] tracking-[0.2em] text-[#a8a6a0] hover:text-[#f0ede6]"
                                >
                                    CLOSE
                                </button>
                            </div>
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                {chapters.map((ch) => {
                                    const isCurrent = activeChapter?.id === ch.id;
                                    return (
                                        <button
                                            key={ch.id}
                                            type="button"
                                            onClick={() => selectChapter(ch)}
                                            className={`writing-row-item border p-3.5 text-left ${isCurrent
                                                ? 'border-[#8a1c24] bg-[#8a1c24]/15'
                                                : 'border-[#ebe8e1]/15 bg-[#050608]'
                                                }`}
                                        >
                                            <div className="flex justify-between text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                                <span>CH. {String(ch.chapter_number).padStart(2, '0')}</span>
                                                <span>♥ {ch.likes_count}</span>
                                            </div>
                                            <p className="font-serif-editorial mt-1 text-sm font-bold text-[#f0ede6]">
                                                {ch.title}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* 3. CUERPO TIPO WATTPAD / LECTOR EDITORIAL */}
                    <section
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(220px, 270px) minmax(0, 1fr)',
                            gap: 0,
                            width: '100%',
                        }}
                        className="max-lg:!grid-cols-1"
                    >
                        {/* Columna izquierda: portada + acciones */}
                        <aside
                            style={{
                                padding: '32px 24px',
                                borderRight: '1px solid rgba(235,232,225,0.12)',
                                background: '#07080b',
                            }}
                            className="max-lg:!border-r-0 max-lg:!border-b"
                        >
                            <div className="writing-card overflow-hidden border border-[#ebe8e1]/20 bg-[#050608]">
                                <img
                                    src={coverSrc}
                                    alt={project.title}
                                    className="writing-card-img aspect-[3/4] w-full object-cover object-[center_22%]"
                                />
                            </div>

                            {activeChapter && (
                                <button
                                    type="button"
                                    onClick={handleLike}
                                    disabled={liking || Boolean(likedIds[activeChapter.id])}
                                    className={`tactical-btn-crimson mt-4 w-full border py-2.5 text-[10px] font-semibold tracking-[0.22em] ${likedIds[activeChapter.id]
                                        ? 'border-[#f0ede6] bg-[#f0ede6] text-[#050608]'
                                        : 'border-[#8a1c24] bg-[#8a1c24] text-white'
                                        }`}
                                >
                                    {likedIds[activeChapter.id]
                                        ? `♥ LIKED (${activeChapter.likes_count})`
                                        : `♡ LIKE CHAPTER (${activeChapter.likes_count})`}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => setShowChapterDrawer((prev) => !prev)}
                                className="mt-2.5 w-full border border-[#ebe8e1]/25 bg-[#0b0d10] py-2.5 text-[10px] tracking-[0.2em] text-[#f0ede6] transition hover:border-[#f0ede6]"
                            >
                                SWITCH CHAPTER →
                            </button>

                            {activeChapter?.content_warning && (
                                <div className="mt-5 border border-[#8a1c24]/60 bg-[#8a1c24]/10 p-3.5">
                                    <p className="text-[9.5px] font-semibold tracking-[0.22em] text-[#f0ede6]">
                                        CONTENT WARNING
                                    </p>
                                    <p className="mt-1 text-xs text-[#a8a6a0]">
                                        {activeChapter.content_warning}
                                    </p>
                                </div>
                            )}
                        </aside>

                        {/* Columna derecha: barra AA + texto fluido + comentarios */}
                        <div
                            style={{
                                position: 'relative',
                                background: '#0b0d10',
                                padding: '28px 32px 84px',
                            }}
                        >
                            <div className="relative mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe8e1]/12 pb-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                        {activeChapter
                                            ? `CHAPTER ${activeChapter.chapter_number}`
                                            : 'ARCHIVE'}
                                    </span>
                                </div>

                                <div className="relative flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setReaderFont((prev) => (prev === 'serif' ? 'sans' : 'serif'))
                                        }
                                        className="border border-[#ebe8e1]/20 bg-[#050608] px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#a8a6a0] transition hover:text-[#f0ede6]"
                                    >
                                        FONT: {readerFont === 'serif' ? 'SERIF' : 'SANS'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setReaderWidth((prev) => (prev === 'normal' ? 'wide' : 'normal'))
                                        }
                                        className="border border-[#ebe8e1]/20 bg-[#050608] px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#a8a6a0] transition hover:text-[#f0ede6]"
                                    >
                                        WIDTH: {readerWidth === 'normal' ? 'BOOK' : 'WIDE'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowAaMenu((prev) => !prev)}
                                        className="border border-[#ebe8e1]/40 bg-[#050608] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608]"
                                    >
                                        AA ▾
                                    </button>

                                    {showAaMenu && (
                                        <div className="absolute top-11 right-0 z-30 w-64 border border-[#ebe8e1]/30 bg-[#050608] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
                                            <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                                <span>A</span>
                                                <span>SIZE: {fontSize}PX</span>
                                                <span>A</span>
                                            </div>
                                            <input
                                                type="range"
                                                min={14}
                                                max={22}
                                                value={fontSize}
                                                onChange={(e) => setFontSize(Number(e.target.value))}
                                                className="mt-2.5 w-full accent-[#8a1c24]"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {!activeChapter ? (
                                <div className="border border-[#ebe8e1]/15 bg-[#050608] p-8 text-center text-xs tracking-[0.22em] text-[#a8a6a0]">
                                    NO CHAPTERS PUBLISHED IN THIS STORY YET.
                                </div>
                            ) : (
                                <div
                                    key={activeChapter.id}
                                    className="tab-panel-enter"
                                    style={{
                                        width: '100%',
                                        maxWidth: readerWidth === 'wide' ? '100%' : 'min(1040px, 100%)',
                                    }}
                                >
                                    <h2 className="font-serif-editorial text-2xl font-bold tracking-[0.05em] text-[#f0ede6] md:text-3xl">
                                        {activeChapter.title}
                                    </h2>

                                    {activeChapter.summary && (
                                        <p className="mt-3 text-xs italic text-[#a8a6a0]">
                                            {activeChapter.summary}
                                        </p>
                                    )}

                                    <article
                                        style={{
                                            marginTop: 28,
                                            paddingLeft: 24,
                                            borderLeft: '1px solid rgba(235, 232, 225, 0.22)',
                                            fontSize,
                                            lineHeight: 1.9,
                                            maxWidth: readerWidth === 'wide' ? '96ch' : '78ch',
                                            fontFamily:
                                                readerFont === 'serif'
                                                    ? "Georgia, 'Times New Roman', serif"
                                                    : 'var(--font-inter), sans-serif',
                                        }}
                                        className="space-y-5 text-[#f0ede6]/90"
                                    >
                                        {activeChapter.content.split('\n').map((p, i) =>
                                            p.trim() ? <p key={i}>{p}</p> : null
                                        )}
                                    </article>

                                    <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#ebe8e1]/15 pt-6">
                                        <span className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                            END OF CHAPTER {activeChapter.chapter_number}
                                        </span>

                                        {nextChapter ? (
                                            <button
                                                type="button"
                                                onClick={() => selectChapter(nextChapter)}
                                                className="tactical-btn-crimson bg-[#8a1c24] px-6 py-2.5 text-[10px] font-semibold tracking-[0.22em] text-white"
                                            >
                                                NEXT: CH. {nextChapter.chapter_number} →
                                            </button>
                                        ) : (
                                            <span className="text-[10px] tracking-[0.22em] text-[#a8a6a0]">
                                                LATEST CHAPTER REACHED
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-10 w-full border border-[#ebe8e1]/18 bg-[#050608] p-6">
                                        <h3 className="font-display text-2xl tracking-[0.08em] text-[#f0ede6]">
                                            READER COMMENTS ({comments.length})
                                        </h3>

                                        <form onSubmit={handleComment} className="mt-4 space-y-3.5">
                                            <input
                                                type="text"
                                                maxLength={40}
                                                value={authorName}
                                                onChange={(e) => setAuthorName(e.target.value)}
                                                placeholder="ALIAS / CALLSIGN"
                                                className="w-full border border-[#ebe8e1]/20 bg-[#0b0d10] px-4 py-2.5 text-sm text-[#f0ede6] focus:border-[#f0ede6] focus:outline-none"
                                            />
                                            <textarea
                                                rows={3}
                                                maxLength={1200}
                                                value={commentBody}
                                                onChange={(e) => setCommentBody(e.target.value)}
                                                placeholder="Leave your thoughts on this chapter..."
                                                className="w-full border border-[#ebe8e1]/20 bg-[#0b0d10] px-4 py-2.5 text-sm text-[#f0ede6] focus:border-[#f0ede6] focus:outline-none"
                                            />
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <button
                                                    type="submit"
                                                    disabled={submitting}
                                                    className="border border-[#ebe8e1]/60 bg-[#0b0d10] px-6 py-2 text-[10px] font-semibold tracking-[0.24em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608]"
                                                >
                                                    {submitting ? 'POSTING...' : 'POST COMMENT'}
                                                </button>
                                                {feedback && (
                                                    <span className="text-xs text-[#a8a6a0]">{feedback}</span>
                                                )}
                                            </div>
                                        </form>

                                        <div className="mt-6 space-y-3 border-t border-[#ebe8e1]/15 pt-5">
                                            {comments.map((c) => (
                                                <div
                                                    key={c.id}
                                                    className="border border-[#ebe8e1]/15 bg-[#0b0d10] p-4"
                                                >
                                                    <div className="flex justify-between text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                                        <span className="font-semibold text-[#f0ede6]">
                                                            {c.author_name}
                                                        </span>
                                                        <span>{new Date(c.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                    <p className="mt-2 text-sm text-[#f0ede6]/85">{c.body}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeChapter && (
                                <button
                                    type="button"
                                    onClick={() => nextChapter && selectChapter(nextChapter)}
                                    disabled={!nextChapter}
                                    aria-label="Siguiente capítulo"
                                    style={{
                                        position: 'absolute',
                                        right: 0,
                                        bottom: 0,
                                        width: 148,
                                        height: 68,
                                        background: '#8a1c24',
                                        clipPath: 'polygon(100% 0, 0 100%, 100% 100%)',
                                        display: 'flex',
                                        alignItems: 'flex-end',
                                        justifyContent: 'flex-end',
                                        padding: '12px 16px',
                                        color: '#fff',
                                        fontSize: 11,
                                        fontWeight: 600,
                                        letterSpacing: '0.16em',
                                        cursor: nextChapter ? 'pointer' : 'default',
                                        opacity: nextChapter ? 1 : 0.55,
                                    }}
                                >
                                    {activeIndex + 1}/{chapters.length} →
                                </button>
                            )}
                        </div>
                    </section>
                </>
            )}
        </main>
    );
}