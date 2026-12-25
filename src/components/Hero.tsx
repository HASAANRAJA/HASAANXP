import { ArrowRight, ExternalLink } from 'lucide-react';
import { CREATOR_AVATAR, HERO_IMAGE } from '../data/starterData';

interface HeroProps {
  resourceCount: number;
  videoCount: number;
  youtubeUrl: string;
  onJumpToSupport: () => void;
}

export function Hero({ resourceCount, videoCount, youtubeUrl, onJumpToSupport }: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-blue-200/10">
      {/* Atmospheric midnight blue depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_70%_55%_at_75%_18%,rgba(59,130,246,0.26),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-blue-600/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left column: Headline & primary CTA */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-blue-300/90">
              @HasaanXP · Official Resource Hub
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.85rem)] font-bold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
              Every app, fix, and link from my videos.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B4C4DE] lg:text-[17px]">
              Skip hunting through old video descriptions. Grab SteamTools, Project Lightning, Lua Tools, Minecraft launchers, and reach out directly on Discord, Instagram, or Email whenever you need a hand.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#links"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#060B16] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                <span>Browse Video Links</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onJumpToSupport}
                className="cursor-pointer text-sm font-medium text-[#CFE0FA] transition-colors duration-150 hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white whitespace-nowrap shrink-0"
              >
                Need help? Contact me
              </button>
            </div>
          </div>

          {/* Right column: Studio desk focal photograph with creator portrait lockup */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[290px] overflow-hidden rounded-3xl border border-blue-200/15 bg-[#0B1528] shadow-[0_28px_90px_-30px_rgba(37,99,235,0.38)] lg:min-h-[390px]">
              <img
                src={HERO_IMAGE}
                alt="Dark blue PC gaming lounge setup with curved monitor and wireless controller"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition duration-500 hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#060B16]/90 via-[#060B16]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                <a
                  href="#about"
                  className="group/creator flex items-center gap-3.5"
                >
                  <img
                    src={CREATOR_AVATAR}
                    alt="Hasaan Gohar"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 shrink-0 rounded-2xl border border-white/30 object-cover object-top transition duration-200 group-hover/creator:scale-105"
                  />
                  <div>
                    <p className="text-xs font-medium text-blue-200/90">
                      PC Gaming · Fixes · Benchmarks
                    </p>
                    <p className="mt-0.5 font-display text-lg font-semibold text-white">
                      Hasaan Gohar
                    </p>
                  </div>
                </a>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open HasaanXP on YouTube"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-[#060B16]/65 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#060B16]"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column unboxed summary strip */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-blue-200/12 pt-8 md:grid-cols-4">
          <div>
            <p className="font-mono text-2xl font-medium tabular-nums text-white">
              {resourceCount}
            </p>
            <p className="mt-1 text-sm text-[#9FB4D4]">Curated apps & links</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium tabular-nums text-white">
              {videoCount}
            </p>
            <p className="mt-1 text-sm text-[#9FB4D4]">Featured video guides</p>
          </div>
          <div>
            <p className="font-display text-xl font-semibold text-white">
              Official Only
            </p>
            <p className="mt-1 text-sm text-[#9FB4D4]">Direct verified downloads</p>
          </div>
          <div>
            <p className="font-display text-xl font-semibold text-white">
              Direct Help
            </p>
            <p className="mt-1 text-sm text-[#9FB4D4]">Discord, Instagram & Email</p>
          </div>
        </div>
      </div>
    </section>
  );
}
