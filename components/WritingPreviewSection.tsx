'use client';

import { useEffect, useState } from 'react';
import ScrollReveal from '@/components/ScrollReveal';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface ProjectPreview {
    id: string;
    slug: string;
    title: string;
    format: string;
    fandom_or_tag: string | null;
    synopsis: string;
    cover_url: string | null;
    status: string;
}

export default function WritingPreviewSection() {
    const [projects, setProjects] = useState<ProjectPreview[]>([]);
    const [activeId, setActiveId] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            if (!isSupabaseConfigured || !supabase) {
                setLoading(false);
                return;
            }

            const { data } = await supabase
                .from('writing_projects')
                .select('id, slug, title, format, fandom_or_tag, synopsis, cover_url, status')
                .eq('published', true)
                .order('created_at', { ascending: false })
                .limit(4);

            const list = data ?? [];
            setProjects(list);
            if (list[0]) setActiveId(list[0].id);
            setLoading(false);
        }

        load();
    }, []);

    const activeProject =
        projects.find((item) => item.id === activeId) ?? projects[0] ?? null;

    const bgCover = activeProject?.cover_url || '/bg-task-force.jpg';

    return (
        <section
            id="writing-preview"
            className="relative min-h-[540px] w-full overflow-x-clip overflow-y-hidden border-b border-[#ebe8e1]/15 bg-[#07090d]"
        >
            {/* Fondo inmersivo con Ken Burns que reacciona a la historia seleccionada */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <img
                    key={activeProject?.id ?? 'default-writing'}
                    src={bgCover}
                    alt={activeProject?.title ?? 'Writing Archive'}
                    className="writing-hero-kenburns h-full w-full object-cover object-[center_24%] opacity-55 brightness-105 saturate-90 will-change-transform"
                />
            </div>

            {/* Viñeta direccional idéntica a la de Arte */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(90deg, rgba(5,6,8,0.9) 0%, rgba(5,6,8,0.6) 48%, rgba(5,6,8,0.28) 100%), linear-gradient(180deg, rgba(5,6,8,0.78) 0%, rgba(5,6,8,0.12) 25%, rgba(5,6,8,0.18) 76%, #050608 100%)',
                }}
            />

            <ScrollReveal>
                <div className="relative z-10 mx-auto grid min-h-[540px] w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-14 md:px-8 lg:grid-cols-12">
                    {/* Izquierda: misma escala, fuente monumental y botones que Arte */}
                    <div className="lg:col-span-6">
                        <p className="text-[10px] font-semibold tracking-[0.34em] text-[#e0525e]">
                            02 // FICTION ARCHIVE // {activeProject?.format ?? 'ORIGINAL & FANFIC'}
                        </p>

                        <h2 className="font-display mt-2 text-[clamp(44px,6.2vw,84px)] leading-[0.94] tracking-[0.04em] text-[#f0ede6] uppercase drop-shadow-[0_14px_36px_rgba(0,0,0,0.9)]">
                            READ THE
                            <br />
                            STORIES IN
                            <br />
                            DARK LORE
                        </h2>

                        <div className="mt-7 flex flex-wrap items-center gap-3.5">
                            <SlideTransitionLink
                                href="/writing"
                                direction="right"
                                className="tactical-btn-crimson inline-flex items-center gap-3 border border-[#f0ede6]/35 bg-[#9e1f29] px-6 py-3.5 text-[11px] font-bold tracking-[0.24em] text-white shadow-[0_10px_30px_rgba(158,31,41,0.45)] transition hover:border-white"
                            >
                                <span>EXPLORE ALL STORIES</span>
                                <span className="text-sm leading-none">→</span>
                            </SlideTransitionLink>

                            {activeProject && (
                                <SlideTransitionLink
                                    href={`/writing/${activeProject.slug}`}
                                    direction="right"
                                    className="border border-[#ebe8e1]/35 bg-[#050608]/80 px-4 py-3 text-[10px] tracking-[0.2em] text-[#f0ede6]/90 backdrop-blur-sm transition hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                                >
                                    READ {activeProject.title} →
                                </SlideTransitionLink>
                            )}
                        </div>

                        <p className="mt-2.5 text-[10px] tracking-[0.2em] text-[#d6d3cc]/80">
                            {projects.length} {projects.length === 1 ? 'SERIES' : 'SERIES'} // CHAPTERS &amp; READER COMMENTS
                        </p>

                        {activeProject && (
                            <blockquote className="mt-6 max-w-md border-l-2 border-[#c93642]/80 bg-[#050608]/55 py-2 pr-3 pl-4 backdrop-blur-[2px]">
                                <p className="font-serif-editorial text-xs leading-relaxed text-[#f0ede6]/90 italic">
                                    “{activeProject.synopsis}”
                                </p>
                                <footer className="mt-1.5 text-[10px] tracking-[0.22em] text-[#c8c5be]">
                                    {activeProject.title}
                                    {activeProject.fandom_or_tag ? ` — ${activeProject.fandom_or_tag}` : ''}
                                </footer>
                            </blockquote>
                        )}
                    </div>

                    {/* Derecha: tarjetas interactivas alineadas con el mismo margen */}
                    <div className="flex flex-col gap-3.5 lg:col-span-6">
                        {loading ? (
                            <div className="border border-[#ebe8e1]/20 bg-[#050608]/75 p-6 text-xs tracking-[0.24em] text-[#a8a6a0]">
                                LOADING STORIES...
                            </div>
                        ) : projects.length === 0 ? (
                            <div className="border border-[#ebe8e1]/20 bg-[#050608]/75 p-6 text-xs tracking-[0.24em] text-[#a8a6a0]">
                                NO PUBLISHED STORIES YET.
                            </div>
                        ) : (
                            projects.map((item) => {
                                const isSelected = item.id === activeProject?.id;
                                return (
                                    <div
                                        key={item.id}
                                        onMouseEnter={() => setActiveId(item.id)}
                                        className="w-full"
                                    >
                                        <SlideTransitionLink
                                            href={`/writing/${item.slug}`}
                                            direction="right"
                                            className={`writing-row-item group flex items-center gap-4 border bg-[#050608]/80 p-3.5 backdrop-blur-sm ${isSelected
                                                    ? 'border-[#e0525e] ring-1 ring-[#e0525e]/45'
                                                    : 'border-[#ebe8e1]/20 opacity-90 hover:opacity-100'
                                                }`}
                                        >
                                            <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#0b0d10]">
                                                <img
                                                    src={item.cover_url || '/bg-task-force.jpg'}
                                                    alt={item.title}
                                                    className="writing-card-img h-full w-full object-cover object-[center_24%]"
                                                />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-[9.5px] font-semibold tracking-[0.22em] text-[#e0525e]">
                                                        {item.format} // {item.status}
                                                    </span>
                                                    <span className="text-[10px] tracking-[0.18em] text-[#f0ede6]/70 transition group-hover:translate-x-1 group-hover:text-white">
                                                        READ →
                                                    </span>
                                                </div>

                                                <h3 className="font-serif-editorial mt-0.5 truncate text-lg font-bold text-[#f0ede6]">
                                                    {item.title}
                                                </h3>

                                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#c8c5be]/85">
                                                    {item.synopsis}
                                                </p>
                                            </div>
                                        </SlideTransitionLink>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </ScrollReveal>
        </section>
    );
}