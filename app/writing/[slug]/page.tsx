'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ScrollProgress from '@/components/ScrollProgress';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface ProjectMeta {
    id: string;
    slug: string;
    title: string;
    format: string;
    synopsis: string;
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
            // Ignorar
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
                .select('id, slug, title, format, synopsis')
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

    return (
        <main className="page-slide-in-right min-h-screen bg-[#050608] text-[#f0ede6]">
            <ScrollProgress />

            <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#ebe8e1]/20 bg-[#050608]/95 px-4 py-4 backdrop-blur-md md:px-8">
                <SlideTransitionLink
                    href="/writing"
                    direction="left"
                    className="border border-[#ebe8e1]/30 bg-[#0b0d10] px-4 py-2 text-[10px] tracking-[0.24em] text-[#f0ede6] transition hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                >
                    &lt;- ALL PROJECTS
                </SlideTransitionLink>

                <div className="text-center">
                    <p className="text-[9px] tracking-[0.3em] text-[#a8a6a0]">
                        {project?.format ?? 'ARCHIVE'}
                    </p>
                    <h1 className="font-serif-editorial text-lg font-bold tracking-[0.08em] text-[#f0ede6] md:text-2xl">
                        {project?.title ?? 'PROJECT'}
                    </h1>
                </div>

                <SlideTransitionLink
                    href="/"
                    direction="left"
                    className="text-[10px] tracking-[0.22em] text-[#a8a6a0] hover:text-[#f0ede6]"
                >
                    HOME
                </SlideTransitionLink>
            </header>

            <section className="w-full px-4 py-8 md:px-8">
                {loading ? (
                    <p className="py-16 text-center text-xs tracking-[0.28em] text-[#a8a6a0]">
                        LOADING CHAPTERS...
                    </p>
                ) : !project ? (
                    <p className="border border-[#ebe8e1]/20 bg-[#0b0d10] p-8 text-center text-xs tracking-[0.24em] text-[#a8a6a0]">
                        PROJECT NOT FOUND.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Selector de capítulos */}
                        <aside className="space-y-2.5 lg:col-span-4">
                            <div className="border border-[#ebe8e1]/20 bg-[#0b0d10] p-4">
                                <p className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">SYNOPSIS</p>
                                <p className="mt-1.5 text-xs leading-relaxed text-[#f0ede6]/80">
                                    {project.synopsis}
                                </p>
                            </div>

                            <p className="pt-2 text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                CHAPTERS ({chapters.length})
                            </p>

                            {chapters.map((ch) => {
                                const selected = activeChapter?.id === ch.id;
                                return (
                                    <button
                                        key={ch.id}
                                        onClick={() => setActiveChapter(ch)}
                                        className={`w-full border p-4 text-left transition ${selected
                                                ? 'border-[#f0ede6] bg-[#101318]'
                                                : 'border-[#ebe8e1]/20 bg-[#0b0d10] hover:border-[#ebe8e1]/45'
                                            }`}
                                    >
                                        <div className="flex justify-between text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                            <span>CH. {String(ch.chapter_number).padStart(2, '0')}</span>
                                            <span>♥ {ch.likes_count}</span>
                                        </div>
                                        <h2 className="font-serif-editorial mt-1 text-sm font-bold text-[#f0ede6]">
                                            {ch.title}
                                        </h2>
                                    </button>
                                );
                            })}
                        </aside>

                        {/* Lector + Likes + Comentarios */}
                        <div className="lg:col-span-8">
                            {!activeChapter ? (
                                <div className="border border-[#ebe8e1]/20 bg-[#0b0d10] p-8 text-center text-xs tracking-[0.22em] text-[#a8a6a0]">
                                    NO CHAPTERS PUBLISHED IN THIS PROJECT YET.
                                </div>
                            ) : (
                                <>
                                    <article className="border border-[#ebe8e1]/20 bg-[#0b0d10] p-6 md:p-10">
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebe8e1]/15 pb-4">
                                            <span className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                                CHAPTER {activeChapter.chapter_number}
                                            </span>
                                            {activeChapter.content_warning && (
                                                <span className="border border-[#8a1c24] bg-[#8a1c24]/20 px-2.5 py-1 text-[9px] tracking-[0.2em] text-[#f0ede6]">
                                                    {activeChapter.content_warning}
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="font-serif-editorial mt-5 text-2xl font-bold tracking-[0.06em] text-[#f0ede6] md:text-3xl">
                                            {activeChapter.title}
                                        </h2>

                                        {activeChapter.summary && (
                                            <p className="mt-3 border-l-2 border-[#ebe8e1]/40 pl-4 text-xs italic text-[#a8a6a0]">
                                                {activeChapter.summary}
                                            </p>
                                        )}

                                        <div className="mt-8 space-y-5 text-[15px] leading-[1.85] text-[#f0ede6]/90">
                                            {activeChapter.content.split('\n').map((p, i) =>
                                                p.trim() ? <p key={i}>{p}</p> : null
                                            )}
                                        </div>

                                        <div className="mt-10 flex items-center justify-between border-t border-[#ebe8e1]/15 pt-6">
                                            <span className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                                END OF CHAPTER
                                            </span>
                                            <button
                                                onClick={handleLike}
                                                disabled={liking || Boolean(likedIds[activeChapter.id])}
                                                className={`border px-5 py-2.5 text-[11px] font-semibold tracking-[0.22em] transition ${likedIds[activeChapter.id]
                                                        ? 'border-[#f0ede6] bg-[#f0ede6] text-[#050608]'
                                                        : 'border-[#ebe8e1]/50 bg-[#050608] text-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]'
                                                    }`}
                                            >
                                                {likedIds[activeChapter.id]
                                                    ? `♥ LIKED (${activeChapter.likes_count})`
                                                    : `♡ LIKE CHAPTER (${activeChapter.likes_count})`}
                                            </button>
                                        </div>
                                    </article>

                                    <div className="mt-6 border border-[#ebe8e1]/20 bg-[#0b0d10] p-6 md:p-8">
                                        <h3 className="font-display text-2xl tracking-[0.08em] text-[#f0ede6]">
                                            COMMENTS ({comments.length})
                                        </h3>

                                        <form onSubmit={handleComment} className="mt-4 space-y-4">
                                            <input
                                                type="text"
                                                maxLength={40}
                                                value={authorName}
                                                onChange={(e) => setAuthorName(e.target.value)}
                                                placeholder="ALIAS / CALLSIGN"
                                                className="w-full border border-[#ebe8e1]/20 bg-[#050608] px-4 py-2.5 text-sm text-[#f0ede6] focus:border-[#f0ede6] focus:outline-none"
                                            />
                                            <textarea
                                                rows={3}
                                                maxLength={1200}
                                                value={commentBody}
                                                onChange={(e) => setCommentBody(e.target.value)}
                                                placeholder="Leave your thoughts on this chapter..."
                                                className="w-full border border-[#ebe8e1]/20 bg-[#050608] px-4 py-2.5 text-sm text-[#f0ede6] focus:border-[#f0ede6] focus:outline-none"
                                            />
                                            <div className="flex flex-wrap items-center justify-between gap-4">
                                                <button
                                                    type="submit"
                                                    disabled={submitting}
                                                    className="border border-[#ebe8e1]/65 bg-[#050608] px-6 py-2.5 text-[11px] font-semibold tracking-[0.24em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608]"
                                                >
                                                    {submitting ? 'POSTING...' : 'POST COMMENT'}
                                                </button>
                                                {feedback && (
                                                    <span className="text-xs text-[#a8a6a0]">{feedback}</span>
                                                )}
                                            </div>
                                        </form>

                                        <div className="mt-6 space-y-3 border-t border-[#ebe8e1]/15 pt-6">
                                            {comments.map((c) => (
                                                <div
                                                    key={c.id}
                                                    className="border border-[#ebe8e1]/15 bg-[#050608] p-4"
                                                >
                                                    <div className="flex justify-between text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                                        <span className="font-semibold text-[#f0ede6]">{c.author_name}</span>
                                                        <span>{new Date(c.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                    <p className="mt-2 text-sm text-[#f0ede6]/85">{c.body}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </section>
        </main>
    );
}