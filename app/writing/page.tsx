'use client';

import { useEffect, useState } from 'react';
import ScrollProgress from '@/components/ScrollProgress';
import SlideTransitionLink from '@/components/SlideTransitionLink';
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

            const enriched = (projectRows ?? []).map((p) => ({
                ...p,
                chapter_count: counts[p.id] ?? 0,
            }));

            setProjects(enriched);
            setLoading(false);
        }

        load();
    }, []);

    const visibleProjects =
        filter === 'ALL'
            ? projects
            : projects.filter((p) => p.format.toUpperCase() === filter);

    return (
        <main className="page-slide-in-right min-h-screen bg-[#050608] text-[#f0ede6]">
            <ScrollProgress />

            {/* Topbar */}
            <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#ebe8e1]/20 bg-[#050608]/95 px-4 py-4 backdrop-blur-md md:px-8">
                <SlideTransitionLink
                    href="/"
                    direction="left"
                    className="border border-[#ebe8e1]/30 bg-[#0b0d10] px-4 py-2 text-[10px] tracking-[0.24em] text-[#f0ede6] transition hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                >
                    &lt;- BACK TO ARCHIVE
                </SlideTransitionLink>

                <div className="text-center">
                    <p className="text-[9px] tracking-[0.32em] text-[#a8a6a0]">
                        LIBRARY // PROJECTS INDEX
                    </p>
                    <h1 className="font-display text-2xl tracking-[0.1em] text-[#f0ede6] md:text-3xl">
                        WRITING &amp; FICTION
                    </h1>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {FORMAT_FILTERS.map((fmt) => (
                        <button
                            key={fmt}
                            onClick={() => setFilter(fmt)}
                            className={`border px-3 py-1.5 text-[10px] tracking-[0.2em] transition ${filter === fmt
                                    ? 'border-[#f0ede6] bg-[#f0ede6] font-semibold text-[#050608]'
                                    : 'border-[#ebe8e1]/20 bg-[#0b0d10] text-[#a8a6a0] hover:border-[#ebe8e1]/50 hover:text-[#f0ede6]'
                                }`}
                        >
                            {fmt}
                        </button>
                    ))}
                </div>
            </header>

            <section className="w-full px-4 py-8 md:px-8">
                {!isSupabaseConfigured ? (
                    <div className="border border-[#8a1c24] bg-[#0b0d10] p-6 text-sm text-[#f0ede6]">
                        Configura Supabase en <code className="text-[#a8a6a0]">.env.local</code> y ejecuta
                        el SQL de <code className="text-[#a8a6a0]">writing_projects</code>.
                    </div>
                ) : loading ? (
                    <p className="py-16 text-center text-xs tracking-[0.28em] text-[#a8a6a0]">
                        LOADING PROJECTS...
                    </p>
                ) : visibleProjects.length === 0 ? (
                    <div className="border border-[#ebe8e1]/20 bg-[#0b0d10] p-10 text-center text-xs tracking-[0.24em] text-[#a8a6a0]">
                        NO PROJECTS IN THIS CATEGORY YET.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {visibleProjects.map((project) => (
                            <SlideTransitionLink
                                key={project.id}
                                href={`/writing/${project.slug}`}
                                direction="right"
                                className="group flex flex-col overflow-hidden border border-[#ebe8e1]/20 bg-gradient-to-b from-[#101318] to-[#07080a] transition duration-300 hover:-translate-y-1 hover:border-[#f0ede6]/60"
                            >
                                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#050608]">
                                    <img
                                        src={project.cover_url || '/bg-task-force.jpg'}
                                        alt={project.title}
                                        className="h-full w-full object-cover object-[center_25%] brightness-95 transition duration-500 group-hover:scale-105"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080a] via-transparent to-transparent" />
                                    <div className="absolute top-3 left-3 flex gap-2">
                                        <span className="border border-[#ebe8e1]/30 bg-[#050608]/85 px-2.5 py-0.5 text-[9px] tracking-[0.2em] text-[#f0ede6]">
                                            {project.format}
                                        </span>
                                        <span className="border border-[#ebe8e1]/20 bg-[#050608]/85 px-2.5 py-0.5 text-[9px] tracking-[0.2em] text-[#a8a6a0]">
                                            {project.status}
                                        </span>
                                    </div>
                                    {project.rating && (
                                        <span className="font-display absolute top-3 right-3 bg-[#8a1c24] px-2 py-0.5 text-xs text-white">
                                            {project.rating}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-1 flex-col justify-between p-5">
                                    <div>
                                        {project.fandom_or_tag && (
                                            <p className="text-[10px] tracking-[0.24em] text-[#a8a6a0]">
                                                {project.fandom_or_tag}
                                            </p>
                                        )}
                                        <h2 className="font-serif-editorial mt-1 text-xl font-bold tracking-[0.06em] text-[#f0ede6]">
                                            {project.title}
                                        </h2>
                                        <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#f0ede6]/80">
                                            {project.synopsis}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-[#ebe8e1]/15 pt-3 text-[10px] tracking-[0.22em] text-[#a8a6a0]">
                                        <span>{project.chapter_count ?? 0} CHAPTERS</span>
                                        <span className="font-semibold text-[#f0ede6] group-hover:underline">
                                            OPEN PROJECT -&gt;
                                        </span>
                                    </div>
                                </div>
                            </SlideTransitionLink>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}