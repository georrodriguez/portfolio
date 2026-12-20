'use client';

import { useEffect, useState } from 'react';
import ArtSection from '@/components/ArtSection';
import BotsSection from '@/components/BotsSection';
import ScrollProgress from '@/components/ScrollProgress';
import ScrollReveal from '@/components/ScrollReveal';
import SlideTransitionLink from '@/components/SlideTransitionLink';
import { PROFILE_CONFIG } from '@/src/data/portfolioData';

type TabKey = 'ART' | 'BOTS';

export default function PortfolioPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('ART');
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

  const handleSelectTab = (tab: TabKey) => {
    setActiveTab(tab);
    const el = document.getElementById('archive-tabs');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="min-h-screen bg-[#050608] text-[#f0ede6]">

      {/* =========================================================
          1. HERO ESTILO RESIDENT EVIL VILLAGE / SPECTRALBUNNY
         ========================================================= */}
      <header className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden border-b border-[#ebe8e1]/20 px-4 py-6 md:px-8 md:py-7">
        {/* Imagen de fondo con parallax suave */}
        <img
          src={PROFILE_CONFIG.heroImage}
          alt=""
          aria-hidden="true"
          style={{ transform: `translate3d(0, ${heroOffset}px, 0) scale(1.06)` }}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-[center_26%] contrast-[1.08] saturate-75 transition-transform duration-150 ease-out will-change-transform"
        />

        {/* Viñeta oscura en V */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,6,8,0.88) 0%, rgba(5,6,8,0.34) 38%, rgba(5,6,8,0.56) 68%, #050608 100%), radial-gradient(ellipse 78% 72% at 50% 45%, transparent 34%, rgba(5,6,8,0.84) 100%)',
          }}
        />

        {/* Partículas flotantes */}
        <div
          aria-hidden="true"
          className="snow-particles pointer-events-none absolute inset-0 z-[2] opacity-65"
        />

        {/* Topbar */}
        <nav className="relative z-10 grid grid-cols-2 items-center gap-4 pb-3 md:grid-cols-3">
          <div className="font-display justify-self-start text-lg tracking-[0.14em] text-[#f0ede6]">
            {PROFILE_CONFIG.brandMain}
            <span className="ml-1 text-[#a8a6a0]">{PROFILE_CONFIG.brandAccent}</span>
          </div>

          <div className="hidden justify-center gap-6 md:flex">
            <button
              onClick={() => handleSelectTab('ART')}
              className="text-[10.5px] font-medium tracking-[0.22em] text-[#f0ede6]/80 transition hover:text-white"
            >
              ART &amp; VGEN
            </button>
            <SlideTransitionLink
              href="/writing"
              direction="right"
              className="text-[10.5px] font-medium tracking-[0.22em] text-[#f0ede6]/80 transition hover:text-white"
            >
              WRITING
            </SlideTransitionLink>
            <button
              onClick={() => handleSelectTab('BOTS')}
              className="text-[10.5px] font-medium tracking-[0.22em] text-[#f0ede6]/80 transition hover:text-white"
            >
              JANITOR BOTS
            </button>
          </div>

          <div className="justify-self-end text-right text-[10.5px] tracking-[0.2em] text-[#a8a6a0]">
            {PROFILE_CONFIG.handle}
          </div>
        </nav>

        {/* Centro del Hero */}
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

          <div className="mt-5">
            <a
              href="#archive-tabs"
              className="inline-block border border-[#f0ede6]/65 bg-[#050608]/75 px-9 py-3 text-[11px] font-semibold tracking-[0.26em] text-[#f0ede6] outline outline-1 outline-offset-[3px] outline-[#f0ede6]/25 transition hover:bg-[#f0ede6] hover:text-[#050608] hover:outline-offset-[5px]"
            >
              ENTER ARCHIVE
            </a>
          </div>

          {/* Flecha blanca animada hacia abajo */}
          <a
            href="#archive-tabs"
            aria-label="Desplazar al archivo"
            className="animate-arrow-bounce relative mx-auto mt-6 block h-9 w-6 text-white opacity-85 transition hover:opacity-100"
          >
            <span className="absolute left-1/2 top-0.5 h-7 w-[1.8px] -translate-x-1/2 bg-current" />
            <span className="absolute bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-[1.8px] border-r-[1.8px] border-current" />
          </a>
        </div>

        {/* Footer del Hero */}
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

      {/* =========================================================
          2. SELECTOR DE TABS (ARTE / ESCRITURA -> /writing / BOTS)
         ========================================================= */}
      <div
        id="archive-tabs"
        className="sticky top-0 z-30 border-b border-[#ebe8e1]/20 bg-[#050608]/95 backdrop-blur-md"
      >
        <div className="flex w-full flex-wrap items-center justify-center gap-2 px-4 py-3.5 md:gap-3 md:px-6">
          <button
            onClick={() => setActiveTab('ART')}
            className={`border px-5 py-2.5 text-[11px] tracking-[0.24em] transition ${activeTab === 'ART'
              ? 'border-[#f0ede6] bg-[#f0ede6] font-semibold text-[#050608]'
              : 'border-[#ebe8e1]/20 bg-[#0b0d10] text-[#a8a6a0] hover:border-[#ebe8e1]/50 hover:text-[#f0ede6]'
              }`}
          >
            01 // ART &amp; VGEN
          </button>

          <SlideTransitionLink
            href="/writing"
            direction="right"
            className="border border-[#ebe8e1]/20 bg-[#0b0d10] px-5 py-2.5 text-[11px] tracking-[0.24em] text-[#a8a6a0] transition hover:border-[#ebe8e1]/50 hover:text-[#f0ede6]"
          >
            02 // WRITING &amp; PROJECTS -&gt;
          </SlideTransitionLink>

          <button
            onClick={() => setActiveTab('BOTS')}
            className={`border px-5 py-2.5 text-[11px] tracking-[0.24em] transition ${activeTab === 'BOTS'
              ? 'border-[#f0ede6] bg-[#f0ede6] font-semibold text-[#050608]'
              : 'border-[#ebe8e1]/20 bg-[#0b0d10] text-[#a8a6a0] hover:border-[#ebe8e1]/50 hover:text-[#f0ede6]'
              }`}
          >
            03 // JANITORAI BOTS
          </button>
        </div>
      </div>

      {/* Contenido activo con transición al cambiar */}
      <div key={activeTab} className="tab-panel-enter min-h-[60vh]">
        {activeTab === 'ART' && <ArtSection />}
        {activeTab === 'BOTS' && <BotsSection />}
      </div>

      {/* =========================================================
          3. ANOTACIÓN FULL-STACK & FOOTER REVELADO AL SCROLL
         ========================================================= */}
      <ScrollReveal>
        <footer className="border-t border-[#ebe8e1]/20 bg-[#07080b] px-4 py-8 md:px-6">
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
              <SlideTransitionLink href="/writing" direction="right" className="hover:text-[#f0ede6]">
                WRITING ARCHIVE -&gt;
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