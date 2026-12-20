'use client';

import { useEffect, useState } from 'react';
import ArtPreviewSection from '@/components/ArtPreviewSection';
import WritingPreviewSection from '@/components/WritingPreviewSection';
import BotsPreviewSection from '@/components/BotsPreviewSection';
import AboutSection from '@/components/AboutSection';
import ScrollReveal from '@/components/ScrollReveal';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { PROFILE_CONFIG } from '@/src/data/portfolioData';

export default function PortfolioLandingPage() {
  const [heroOffset, setHeroOffset] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setHeroOffset(Math.min(90, window.scrollY * 0.22));
        rafId = 0;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#050608] text-[#f0ede6]">

      {/* 1. HERO */}
      <header className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden border-b border-[#ebe8e1]/20 px-4 py-6 md:px-8 md:py-7">
        <img
          src={PROFILE_CONFIG.heroImage}
          alt=""
          aria-hidden="true"
          style={{ transform: `translate3d(0, ${heroOffset}px, 0) scale(1.06)` }}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-[center_26%] contrast-[1.08] saturate-75 transition-transform duration-150 ease-out will-change-transform"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,6,8,0.88) 0%, rgba(5,6,8,0.34) 38%, rgba(5,6,8,0.56) 68%, #050608 100%), radial-gradient(ellipse 78% 72% at 50% 45%, transparent 34%, rgba(5,6,8,0.84) 100%)',
          }}
        />

        <div
          aria-hidden="true"
          className="snow-particles pointer-events-none absolute inset-0 z-[2] opacity-65"
        />

        <nav className="relative z-10 grid grid-cols-2 items-center gap-4 pb-3 md:grid-cols-3">
          <div className="font-display justify-self-start text-lg tracking-[0.14em] text-[#f0ede6]">
            {PROFILE_CONFIG.brandMain}
            <span className="ml-1 text-[#a8a6a0]">{PROFILE_CONFIG.brandAccent}</span>
          </div>

          <div className="hidden justify-center gap-6 md:flex">
            <SlideTransitionLink
              href="/art"
              direction="right"
              className="text-[10.5px] font-medium tracking-[0.22em] text-[#f0ede6]/80 transition hover:text-white"
            >
              ART
            </SlideTransitionLink>
            <SlideTransitionLink
              href="/writing"
              direction="right"
              className="text-[10.5px] font-medium tracking-[0.22em] text-[#f0ede6]/80 transition hover:text-white"
            >
              WRITING
            </SlideTransitionLink>
            <a
              href="#bots-section"
              className="text-[10.5px] font-medium tracking-[0.22em] text-[#f0ede6]/80 transition hover:text-white"
            >
              JANITOR BOTS
            </a>
          </div>

          <div className="justify-self-end text-right text-[10.5px] tracking-[0.2em] text-[#a8a6a0]">
            {PROFILE_CONFIG.handle}
          </div>
        </nav>

        <div className="relative z-10 my-auto px-2 py-8 text-center">
          <p className="mb-2 text-[11px] tracking-[0.36em] text-[#a8a6a0]">
            DIGITAL ARTIST // WRITER // FULL-STACK DEV
          </p>
          <h1 className="font-display text-[clamp(64px,12vw,140px)] leading-[0.9] tracking-[0.05em] text-[#f0ede6] uppercase drop-shadow-[0_20px_50px_rgba(0,0,0,0.98)]">
            SPECTRAL
          </h1>
          <p className="font-serif-editorial mt-3 text-[clamp(12px,1.8vw,20px)] font-bold tracking-[0.34em] text-[#f0ede6] drop-shadow-[0_6px_20px_rgba(0,0,0,0.9)]">
            CREATIVE &amp; TACTICAL ARCHIVE
          </p>
          <p className="mt-7 text-[10.5px] tracking-[0.34em] text-[#a8a6a0]">
            VGEN COMMISSIONS // ORIGINAL FICTION // CHARACTER BOTS
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <SlideTransitionLink
              href="/art"
              direction="right"
              className="inline-block border border-[#f0ede6]/65 bg-[#050608]/75 px-7 py-3 text-[11px] font-semibold tracking-[0.24em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608]"
            >
              ART GALLERY →
            </SlideTransitionLink>
            <SlideTransitionLink
              href="/writing"
              direction="right"
              className="tactical-btn-crimson inline-block bg-[#8a1c24] px-7 py-3 text-[11px] font-semibold tracking-[0.24em] text-white"
            >
              WRITING ARCHIVE →
            </SlideTransitionLink>
          </div>

          <a
            href="#art-preview"
            aria-label="Desplazar a la previsualización"
            className="animate-arrow-bounce relative mx-auto mt-6 block h-9 w-6 text-white opacity-85 transition hover:opacity-100"
          >
            <span className="absolute left-1/2 top-0.5 h-7 w-[1.8px] -translate-x-1/2 bg-current" />
            <span className="absolute bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-[1.8px] border-r-[1.8px] border-current" />
          </a>
        </div>

        <div className="relative z-10 flex items-end justify-between gap-4 pt-4">
          <div className="font-display text-base tracking-[0.16em] text-[#f0ede6]/80">
            GEO // DEV
          </div>
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="border border-[#f0ede6]/35 px-3 py-0.5 text-[10px] tracking-[0.24em] text-[#f0ede6]">
              MULTIDISCIPLINARY PORTFOLIO
            </span>
            <small className="hidden text-[10px] text-[#a8a6a0] sm:block">
              Illustration, dark romance fiction &amp; interactive character design.
            </small>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display bg-[#8a1c24] px-2 py-1 text-sm tracking-[0.05em] text-white">
              18+
            </span>
            <span className="text-[9px] leading-tight tracking-[0.14em] text-[#a8a6a0]">
              DARK FICTION
              <br />
              ARCHIVE
            </span>
          </div>
        </div>
      </header>

      {/* 2. PREVIEW DE ARTE -> /art */}
      <ArtPreviewSection />

      {/* 4. BOTS EN LANDING */}
      <section id="bots-section" className="w-full py-6">
        <BotsPreviewSection />
      </section>

      {/* 3. PREVIEW DE NOVELAS -> /writing */}
      <WritingPreviewSection />

      {/* 3. About */}
      <AboutSection />



      {/* 5. FOOTER */}
      <ScrollReveal>
        <footer className="border-t border-[#ebe8e1]/20 bg-[#07080b] px-4 py-8 md:px-8">
          <div className="flex w-full flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-[10px] tracking-[0.28em] text-[#a8a6a0]">
                SYSTEM NOTE // FULL-STACK ARCHITECTURE
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#f0ede6]/80">
                Designed, illustrated &amp; engineered from scratch by{' '}
                <span className="font-semibold text-[#f0ede6]">SPECTRALBUNNY (GEO)</span> using
                Next.js 16, React 19, TypeScript, Tailwind CSS v4 &amp; Supabase.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-[10px] tracking-[0.22em] text-[#a8a6a0]">
              <SlideTransitionLink href="/art" direction="right" className="hover:text-[#f0ede6]">
                ART →
              </SlideTransitionLink>
              <SlideTransitionLink href="/writing" direction="right" className="hover:text-[#f0ede6]">
                WRITING →
              </SlideTransitionLink>
              <a
                href={PROFILE_CONFIG.vgenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#f0ede6]"
              >
                VGEN ↗
              </a>
              <a
                href={PROFILE_CONFIG.janitorProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#f0ede6]"
              >
                JANITORAI ↗
              </a>
            </div>
          </div>
        </footer>
      </ScrollReveal>
    </main>
  );
}