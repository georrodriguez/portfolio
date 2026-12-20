import { JANITOR_BOTS, PROFILE_CONFIG } from '@/src/data/portfolioData';

export default function BotsSection() {
    return (
        <section className="mx-auto max-w-6xl px-6 py-16 md:px-12">
            <div className="mb-10 flex flex-col items-start justify-between gap-6 border-b border-[#ebe8e1]/20 pb-8 md:flex-row md:items-end">
                <div>
                    <p className="text-[11px] tracking-[0.32em] text-[#a8a6a0]">
                        03 // INTERACTIVE CHARACTER SIMULATIONS
                    </p>
                    <h2 className="font-display mt-1 text-4xl tracking-[0.08em] text-[#f0ede6] md:text-6xl">
                        JANITORAI ARCHIVE
                    </h2>
                </div>

                <a
                    href={PROFILE_CONFIG.janitorProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-[#ebe8e1]/65 bg-[#050608] px-6 py-2.5 text-[11px] font-semibold tracking-[0.24em] text-[#f0ede6] transition hover:bg-[#f0ede6] hover:text-[#050608]"
                >
                    FULL JANITOR PROFILE ↗
                </a>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {JANITOR_BOTS.map((bot) => (
                    <a
                        key={bot.id}
                        href={bot.janitorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col overflow-hidden border border-[#ebe8e1]/20 bg-gradient-to-b from-[#101318] to-[#07080a] transition duration-300 hover:-translate-y-1.5 hover:border-[#ebe8e1]/50 sm:flex-row"
                    >
                        <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#07080a] sm:w-48">
                            <img
                                src={bot.imageUrl}
                                alt={bot.name}
                                className="h-full w-full object-cover grayscale-[35%] contrast-110 brightness-90 transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                            />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="border border-[#ebe8e1]/20 px-2 py-0.5 text-[9px] tracking-[0.2em] text-[#a8a6a0]">
                                        {bot.faction}
                                    </span>
                                    <span className="border border-[#ebe8e1]/20 px-2 py-0.5 text-[9px] tracking-[0.2em] text-[#f0ede6]">
                                        {bot.pov}
                                    </span>
                                </div>

                                <h3 className="font-serif-editorial mt-3 text-lg font-bold tracking-[0.06em] text-[#f0ede6]">
                                    {bot.name}
                                </h3>
                                <p className="mt-2 text-xs leading-relaxed text-[#f0ede6]/75">
                                    {bot.tagline}
                                </p>
                            </div>

                            <span className="mt-5 inline-block text-[10px] font-semibold tracking-[0.24em] text-[#f0ede6] group-hover:underline">
                                LAUNCH SIMULATION ON JANITORAI ↗
                            </span>
                        </div>
                    </a>
                ))}
            </div>
        </section>
    );
}