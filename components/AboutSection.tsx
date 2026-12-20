'use client';

import ScrollReveal from '@/components/ScrollReveal';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { PROFILE_CONFIG } from '@/src/data/portfolioData';

interface SkillGroup {
    role: string;
    tag: string;
    items: string[];
}

interface ExperienceEntry {
    year: string;
    title: string;
    org: string;
    description: string;
}

const SKILL_GROUPS: SkillGroup[] = [
    {
        role: 'Art & Direction',
        tag: '01 // VISUAL',
        items: ['Character Design', 'Splash Art', 'Expression Sheets', 'Dark Editorial', 'VGen Ready'],
    },
    {
        role: 'Fiction & Bots',
        tag: '02 // NARRATIVE',
        items: ['Dark Romance', 'Tactical Lore', 'Serial Chapters', 'JanitorAI Prompts', 'Worldbuilding'],
    },
    {
        role: 'Engineering',
        tag: '03 // STACK',
        items: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'Supabase'],
    },
];

const EXPERIENCE_TIMELINE: ExperienceEntry[] = [
    {
        year: '2026',
        title: 'Creative Director & Full-Stack Builder',
        org: 'SPECTRALBUNNY // GEO',
        description:
            'Designed and engineered this multidisciplinary archive from scratch, integrating Supabase chapters, comments, masonry art galleries, and character selectors.',
    },
    {
        year: '2025',
        title: 'Character Author & Commission Artist',
        org: 'VGEN & JANITORAI',
        description:
            'Developed multi-scenario bots, lore dossiers, and high-contrast illustrations focused on atmospheric tension and expressive character framing.',
    },
];

export default function AboutSection() {
    const emblemSrc: string = PROFILE_CONFIG.heroImage || '/bg-task-force.jpg';

    const socials = [
        { label: 'VGEN', href: PROFILE_CONFIG.vgenUrl, external: true },
        { label: 'JANITORAI', href: PROFILE_CONFIG.janitorProfileUrl, external: true },
        { label: 'ART GALLERY', href: '/art', external: false },
        { label: 'WRITING ARCHIVE', href: '/writing', external: false },
    ];

    return (
        <section
            id="about-section"
            className="relative w-full overflow-x-clip border-b border-[#ebe8e1]/15 bg-[#050608] py-16 md:py-20"
        >
            <div className="mx-auto w-full max-w-[1440px] space-y-16 px-4 md:px-8">
                {/* 1. ABOUT ME + EMBLEMA */}
                <ScrollReveal>
                    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            <p className="text-[10px] font-semibold tracking-[0.34em] text-[#e0525e]">
                                04 // OPERATOR DOSSIER
                            </p>
                            <h2 className="font-display mt-2 text-[clamp(40px,5.2vw,68px)] leading-[0.95] tracking-[0.04em] text-[#f0ede6] uppercase">
                                About Me
                            </h2>

                            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#f0ede6]/82 md:text-[15px]">
                                <p>
                                    I&apos;m <strong className="text-[#f0ede6]">SPECTRALBUNNY (GEO)</strong>, a
                                    multidisciplinary artist, fiction writer, and full-stack developer building
                                    atmospheric web experiences where visual direction and narrative carry equal
                                    weight.
                                </p>
                                <p>
                                    Outside code and canvases, I spend my time drafting dark romance and tactical
                                    serials, tuning interactive character bots, and refining editorial UI motion
                                    without sacrificing readability.
                                </p>
                                <p className="text-[#a8a6a0]">
                                    Open to select commissions, creative collaborations, and lore-heavy builds.
                                </p>
                            </div>

                            <div className="mt-7 flex flex-wrap items-center gap-2.5">
                                {socials.map((item) =>
                                    item.external ? (
                                        <a
                                            key={item.label}
                                            href={item.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="border border-[#ebe8e1]/25 bg-[#0b0d10] px-4 py-2 text-[10px] tracking-[0.22em] text-[#f0ede6] transition hover:border-[#e0525e] hover:bg-[#8a1c24]/20"
                                        >
                                            {item.label} ↗
                                        </a>
                                    ) : (
                                        <SlideTransitionLink
                                            key={item.label}
                                            href={item.href}
                                            direction="right"
                                            className="border border-[#ebe8e1]/25 bg-[#0b0d10] px-4 py-2 text-[10px] tracking-[0.22em] text-[#f0ede6] transition hover:border-[#f0ede6] hover:bg-[#f0ede6] hover:text-[#050608]"
                                        >
                                            {item.label} →
                                        </SlideTransitionLink>
                                    )
                                )}
                            </div>
                        </div>

                        <div className="flex justify-center lg:col-span-5">
                            <div className="writing-card relative w-full max-w-[380px] overflow-hidden border border-[#ebe8e1]/20 bg-[#0b0d10] p-3">
                                <div className="relative aspect-square w-full overflow-hidden bg-[#07090d]">
                                    <img
                                        src={emblemSrc}
                                        alt={PROFILE_CONFIG.handle}
                                        className="writing-card-img h-full w-full object-cover object-[center_22%]"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0"
                                        style={{
                                            background:
                                                'linear-gradient(180deg, transparent 58%, rgba(5,6,8,0.92) 100%)',
                                        }}
                                    />
                                    <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between">
                                        <div>
                                            <p className="text-[9px] tracking-[0.26em] text-[#e0525e]">
                                                HANDLE
                                            </p>
                                            <p className="font-display text-xl tracking-[0.08em] text-[#f0ede6]">
                                                {PROFILE_CONFIG.handle}
                                            </p>
                                        </div>
                                        <span className="border border-[#ebe8e1]/30 bg-[#050608]/80 px-2 py-0.5 text-[9px] tracking-[0.2em] text-[#f0ede6]">
                                            ACTIVE
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ScrollReveal>

                {/* 2. SKILLS & TECHNOLOGIES */}
                <ScrollReveal>
                    <div>
                        <div className="mb-6 flex items-end justify-between border-b border-[#ebe8e1]/15 pb-3">
                            <h3 className="font-display text-2xl tracking-[0.06em] text-[#f0ede6] uppercase md:text-3xl">
                                Skills &amp; Technologies
                            </h3>
                            <span className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                CAPABILITIES
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            {SKILL_GROUPS.map((group) => (
                                <div
                                    key={group.role}
                                    className="writing-card border border-[#ebe8e1]/16 bg-[#0b0d10] p-6"
                                >
                                    <p className="text-[9.5px] tracking-[0.28em] text-[#e0525e]">
                                        {group.tag}
                                    </p>
                                    <h4 className="font-serif-editorial mt-1 text-lg font-bold text-[#f0ede6]">
                                        {group.role}
                                    </h4>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {group.items.map((skill) => (
                                            <span
                                                key={skill}
                                                className="rounded-full border border-[#8a1c24]/55 bg-[#050608] px-3 py-1 text-[11px] text-[#f0ede6]/88 transition hover:border-[#e0525e] hover:text-white"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </ScrollReveal>

                {/* 3. EXPERIENCE TIMELINE */}
                <ScrollReveal>
                    <div>
                        <div className="mb-6 flex items-end justify-between border-b border-[#ebe8e1]/15 pb-3">
                            <h3 className="font-display text-2xl tracking-[0.06em] text-[#f0ede6] uppercase md:text-3xl">
                                Experience
                            </h3>
                            <span className="text-[10px] tracking-[0.26em] text-[#a8a6a0]">
                                LOG
                            </span>
                        </div>

                        <div className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[23px] before:w-px before:bg-[#8a1c24]/55">
                            {EXPERIENCE_TIMELINE.map((entry) => (
                                <div
                                    key={`${entry.year}-${entry.title}`}
                                    className="relative flex items-start gap-5 md:gap-7"
                                >
                                    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#e0525e]/70 bg-[#8a1c24] font-display text-sm tracking-[0.08em] text-white shadow-[0_0_20px_rgba(138,28,36,0.45)]">
                                        {entry.year}
                                    </div>

                                    <div className="flex-1 border border-[#ebe8e1]/16 bg-[#0b0d10] p-5 md:p-6">
                                        <h4 className="font-serif-editorial text-lg font-bold text-[#f0ede6]">
                                            {entry.title}
                                        </h4>
                                        <p className="mt-0.5 text-[10px] font-semibold tracking-[0.24em] text-[#e0525e]">
                                            at {entry.org}
                                        </p>
                                        <p className="mt-2.5 text-xs leading-relaxed text-[#f0ede6]/80 md:text-sm">
                                            {entry.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </ScrollReveal>
            </div>
        </section>
    );
}