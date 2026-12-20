'use client';

import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface Chapter {
    id: string;
    slug: string;
    series_title: string;
    chapter_number: number;
    title: string;
    summary: string | null;
    content: string;
    content_warning: string | null;
    likes_count: number;
    created_at: string;
}

interface ChapterComment {
    id: string;
    chapter_id: string;
    author_name: string;
    body: string;
    created_at: string;
}

export default function WritingSection() {
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);
    const [comments, setComments] = useState<ChapterComment[]>([]);
    const [loadingChapters, setLoadingChapters] = useState(true);
    const [loadingComments, setLoadingComments] = useState(false);

    // Likes locales para evitar spam en la misma sesión/navegador
    const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
    const [liking, setLiking] = useState(false);

    // Formulario de comentario
    const [authorName, setAuthorName] = useState('');
    const [commentBody, setCommentBody] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('spectral_liked_chapters');
            if (saved) setLikedIds(JSON.parse(saved));
        } catch {
            // Ignorar si localStorage está bloqueado
        }
    }, []);

    // Cargar lista de capítulos desde Supabase
    useEffect(() => {
        async function fetchChapters() {
            if (!isSupabaseConfigured || !supabase) {
                setLoadingChapters(false);
                return;
            }

            const { data, error } = await supabase
                .from('chapters')
                .select('*')
                .eq('published', true)
                .order('created_at', { ascending: false });

            if (!error && data) {
                setChapters(data);
                if (data.length > 0) {
                    setActiveChapter(data[0]);
                }
            }
            setLoadingChapters(false);
        }

        fetchChapters();
    }, []);

    // Cargar comentarios cuando cambia el capítulo activo
    useEffect(() => {
        async function fetchComments() {
            if (!activeChapter || !supabase) return;
            setLoadingComments(true);

            const { data, error } = await supabase
                .from('chapter_comments')
                .select('*')
                .eq('chapter_id', activeChapter.id)
                .order('created_at', { ascending: false });

            if (!error && data) {
                setComments(data);
            }
            setLoadingComments(false);
        }

        fetchComments();
    }, [activeChapter]);

    // Dar Me Gusta vía RPC
    async function handleLike() {
        if (!activeChapter || !supabase || liking || likedIds[activeChapter.id]) return;
        setLiking(true);

        const { data, error } = await supabase.rpc('increment_chapter_likes', {
            target_chapter_id: activeChapter.id,
        });

        if (!error && typeof data === 'number') {
            const updated = { ...activeChapter, likes_count: data };
            setActiveChapter(updated);
            setChapters((prev) =>
                prev.map((ch) => (ch.id === activeChapter.id ? updated : ch))
            );

            const nextLiked = { ...likedIds, [activeChapter.id]: true };
            setLikedIds(nextLiked);
            try {
                localStorage.setItem('spectral_liked_chapters', JSON.stringify(nextLiked));
            } catch {
                // Ignorar
            }
        }
        setLiking(false);
    }

    // Enviar comentario
    async function handleCommentSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!activeChapter || !supabase || submittingComment) return;

        const cleanName = authorName.trim();
        const cleanBody = commentBody.trim();
        if (cleanName.length < 2 || cleanBody.length < 2) {
            setFeedbackMsg('Escribe un nombre (mín. 2 caracteres) y un comentario.');
            return;
        }

        setSubmittingComment(true);
        setFeedbackMsg(null);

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
            setFeedbackMsg('Error al publicar el comentario. Revisa las políticas RLS en Supabase.');
        } else if (data) {
            setComments((prev) => [data, ...prev]);
            setCommentBody('');
            setFeedbackMsg('Comentario archivado.');
        }

        setSubmittingComment(false);
    }

    return (
        <section className="mx-auto max-w-6xl px-6 py-16 md:px-12">
            <div className="mb-10 border-b border-[#ebe8e1]/20 pb-8">
                <p className="text-[11px] tracking-[0.32em] text-[#a8a6a0]">
                    02 // FICTION, CHAPTERS &amp; LORE LOGS
                </p>
                <h2 className="font-display mt-1 text-4xl tracking-[0.08em] text-[#f0ede6] md:text-6xl">
                    WRITING ARCHIVE
                </h2>
            </div>

            {!isSupabaseConfigured ? (
                <div className="border border-[#8a1c24] bg-[#0b0d10] p-6 text-sm text-[#f0ede6]">
                    <p className="font-semibold tracking-[0.14em] uppercase">
                        SUPABASE NO CONFIGURADO TODAVÍA
                    </p>
                    <p className="mt-2 text-[#a8a6a0]">
                        Agrega <code className="text-[#f0ede6]">NEXT_PUBLIC_SUPABASE_URL</code> y{' '}
                        <code className="text-[#f0ede6]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> en tu archivo{' '}
                        <code className="text-[#f0ede6]">.env.local</code> y ejecuta el SQL del Paso 2 para
                        activar los capítulos, likes y comentarios.
                    </p>
                </div>
            ) : loadingChapters ? (
                <p className="py-12 text-center text-xs tracking-[0.28em] text-[#a8a6a0]">
                    LOADING ARCHIVE TRANSMISSIONS...
                </p>
            ) : chapters.length === 0 ? (
                <p className="border border-[#ebe8e1]/20 bg-[#0b0d10] p-8 text-center text-xs tracking-[0.22em] text-[#a8a6a0]">
                    NO PUBLISHED CHAPTERS FOUND IN SUPABASE.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Columna izquierda: Índice de capítulos */}
                    <aside className="space-y-3 lg:col-span-4">
                        <p className="mb-3 text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                            SELECT CHAPTER ({chapters.length})
                        </p>
                        {chapters.map((ch) => {
                            const isSelected = activeChapter?.id === ch.id;
                            return (
                                <button
                                    key={ch.id}
                                    onClick={() => setActiveChapter(ch)}
                                    className={`w-full border p-4 text-left transition ${isSelected
                                        ? 'border-[#f0ede6] bg-[#101318]'
                                        : 'border-[#ebe8e1]/20 bg-[#0b0d10] hover:border-[#ebe8e1]/45'
                                        }`}
                                >
                                    <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                        <span>CH. {String(ch.chapter_number).padStart(2, '0')}</span>
                                        <span>♥ {ch.likes_count}</span>
                                    </div>
                                    <h3 className="font-serif-editorial mt-1.5 text-sm font-bold tracking-[0.05em] text-[#f0ede6]">
                                        {ch.title}
                                    </h3>
                                    <p className="mt-1 text-[10px] tracking-[0.16em] text-[#a8a6a0]">
                                        {ch.series_title}
                                    </p>
                                </button>
                            );
                        })}
                    </aside>

                    {/* Columna derecha: Lector + Likes + Comentarios */}
                    {activeChapter && (
                        <div className="lg:col-span-8">
                            <article className="border border-[#ebe8e1]/20 bg-[#0b0d10] p-6 md:p-10">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebe8e1]/15 pb-4">
                                    <span className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                        {activeChapter.series_title} / CHAPTER {activeChapter.chapter_number}
                                    </span>
                                    {activeChapter.content_warning && (
                                        <span className="border border-[#8a1c24] bg-[#8a1c24]/20 px-2.5 py-1 text-[9px] tracking-[0.2em] text-[#f0ede6]">
                                            {activeChapter.content_warning}
                                        </span>
                                    )}
                                </div>

                                <h3 className="font-serif-editorial mt-5 text-2xl font-bold tracking-[0.06em] text-[#f0ede6] md:text-3xl">
                                    {activeChapter.title}
                                </h3>

                                {activeChapter.summary && (
                                    <p className="mt-3 border-l-2 border-[#ebe8e1]/40 pl-4 text-xs italic text-[#a8a6a0]">
                                        {activeChapter.summary}
                                    </p>
                                )}

                                {/* Cuerpo del capítulo */}
                                <div className="mt-8 space-y-5 text-[15px] leading-[1.85] text-[#f0ede6]/90">
                                    {activeChapter.content.split('\n').map((paragraph, idx) =>
                                        paragraph.trim() ? <p key={idx}>{paragraph}</p> : null
                                    )}
                                </div>

                                {/* Barra de Me Gusta */}
                                <div className="mt-10 flex items-center justify-between border-t border-[#ebe8e1]/15 pt-6">
                                    <span className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                        END OF TRANSMISSION
                                    </span>

                                    <button
                                        onClick={handleLike}
                                        disabled={liking || Boolean(likedIds[activeChapter.id])}
                                        className={`border px-5 py-2.5 text-[11px] font-semibold tracking-[0.22em] transition ${likedIds[activeChapter.id]
                                            ? 'border-[#f0ede6] bg-[#f0ede6] text-[#050608]'
                                            : 'border-[#ebe8e1]/50 bg-[#050608] text-[#f0ede6] hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]'
                                            }`}
                                    >
                                        {likedIds[activeChapter.id]
                                            ? `♥ LIKED (${activeChapter.likes_count})`
                                            : `♡ LIKE CHAPTER (${activeChapter.likes_count})`}
                                    </button>
                                </div>
                            </article>

                            {/* Sección de Comentarios */}
                            <div className="mt-8 border border-[#ebe8e1]/20 bg-[#0b0d10] p-6 md:p-8">
                                <h4 className="font-display text-2xl tracking-[0.08em] text-[#f0ede6]">
                                    READER LOGS // COMMENTS ({comments.length})
                                </h4>

                                <form onSubmit={handleCommentSubmit} className="mt-5 space-y-4">
                                    <div>
                                        <label className="mb-1.5 block text-[10px] tracking-[0.22em] text-[#a8a6a0]">
                                            ALIAS / CALLSIGN
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={40}
                                            value={authorName}
                                            onChange={(e) => setAuthorName(e.target.value)}
                                            placeholder="Ghost_01"
                                            className="w-full border border-[#ebe8e1]/20 bg-[#050608] px-4 py-2.5 text-sm text-[#f0ede6] placeholder-[#a8a6a0]/40 focus:border-[#f0ede6] focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[10px] tracking-[0.22em] text-[#a8a6a0]">
                                            MESSAGE
                                        </label>
                                        <textarea
                                            rows={3}
                                            maxLength={1200}
                                            value={commentBody}
                                            onChange={(e) => setCommentBody(e.target.value)}
                                            placeholder="Leave your thoughts on this chapter..."
                                            className="w-full border border-[#ebe8e1]/20 bg-[#050608] px-4 py-2.5 text-sm text-[#f0ede6] placeholder-[#a8a6a0]/40 focus:border-[#f0ede6] focus:outline-none"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <button
                                            type="submit"
                                            disabled={submittingComment}
                                            className="border border-[#ebe8e1]/65 bg-[#050608] px-6 py-2.5 text-[11px] font-semibold tracking-[0.24em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608] disabled:opacity-50"
                                        >
                                            {submittingComment ? 'TRANSMITTING...' : 'POST COMMENT'}
                                        </button>

                                        {feedbackMsg && (
                                            <span className="text-xs tracking-[0.12em] text-[#a8a6a0]">
                                                {feedbackMsg}
                                            </span>
                                        )}
                                    </div>
                                </form>

                                {/* Lista de comentarios */}
                                <div className="mt-8 space-y-4 border-t border-[#ebe8e1]/15 pt-6">
                                    {loadingComments ? (
                                        <p className="text-xs tracking-[0.2em] text-[#a8a6a0]">LOADING COMMENTS...</p>
                                    ) : comments.length === 0 ? (
                                        <p className="text-xs tracking-[0.16em] text-[#a8a6a0]">
                                            No comments yet. Be the first to leave a log.
                                        </p>
                                    ) : (
                                        comments.map((c) => (
                                            <div
                                                key={c.id}
                                                className="border border-[#ebe8e1]/15 bg-[#050608] p-4"
                                            >
                                                <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-[#a8a6a0]">
                                                    <span className="font-semibold text-[#f0ede6]">{c.author_name}</span>
                                                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <p className="mt-2 text-sm leading-relaxed text-[#f0ede6]/85">{c.body}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}