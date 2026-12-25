import { ArrowUpRight } from 'lucide-react';
import { CREATOR_AVATAR } from '../data/starterData';
import type { SiteSettings } from '../types';

interface AboutCreatorProps {
  settings: SiteSettings;
}

export function AboutCreator({ settings }: AboutCreatorProps) {
  return (
    <section
      id="about"
      className="border-b border-blue-200/10 bg-[#060B16]"
    >
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Portrait card with Hasaan's real photo */}
          <div className="lg:col-span-5">
            <div className="group relative mx-auto max-w-md overflow-hidden rounded-3xl border border-blue-200/15 bg-[#0B1528] shadow-[0_24px_80px_-24px_rgba(37,99,235,0.28)]">
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src={CREATOR_AVATAR}
                  alt="Hasaan Gohar playing acoustic guitar outdoors"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#060B16]/95 via-[#060B16]/45 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-medium text-blue-300">
                  Creator & Gamer
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  Hasaan Gohar
                </p>
              </div>
            </div>
          </div>

          {/* Creator story */}
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-blue-300/90">
              Meet the Creator
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Built for gamers who want straight answers and working links.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B4C4DE]">
              Hey, I&apos;m Hasaan — behind <strong className="font-semibold text-white">@HasaanXP</strong>. I make straight-to-the-point PC gaming tutorials covering games like GTA V, Forza Horizon 4 &amp; 5, GTA IV fixes, God of War Ragnarök, Minecraft setups, and low-end PC FPS tests.
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#B4C4DE]">
              I built this website so you never have to dig through old video comments for a link again. Everything I mention in a video lives right here — clean, updated, and one click away.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-blue-200/12 pt-7 sm:grid-cols-3">
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  Steam & Setup
                </p>
                <p className="mt-1 text-sm text-[#94ADCF]">
                  GTA V, Forza 4 &amp; 5, God of War walkthroughs
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  PC Error Fixes
                </p>
                <p className="mt-1 text-sm text-[#94ADCF]">
                  GTA IV, EA App workarounds &amp; DLL runtimes
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  Low-End Tests
                </p>
                <p className="mt-1 text-sm text-[#94ADCF]">
                  Resident Evil 7, Minecraft &amp; 2GB/4GB RAM picks
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100 whitespace-nowrap"
              >
                <span>Subscribe on YouTube</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              {settings.discordUrl && (
                <a
                  href={settings.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200/15 bg-[#0B1528] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-blue-400/45 whitespace-nowrap"
                >
                  <span>Join Discord</span>
                </a>
              )}
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200/15 bg-[#0B1528] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-blue-400/45 whitespace-nowrap"
                >
                  <span>Instagram DM</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
