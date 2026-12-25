import { CREATOR_AVATAR } from '../data/starterData';
import type { SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  onOpenStudio: () => void;
}

export function Footer({ settings, onOpenStudio }: FooterProps) {
  return (
    <footer className="border-t border-blue-200/10 bg-[#050A14]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={CREATOR_AVATAR}
            alt="Hasaan Gohar"
            referrerPolicy="no-referrer"
            className="h-11 w-11 rounded-2xl border border-blue-200/20 object-cover object-top"
          />
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-white">
              HasaanXP
            </p>
            <p className="text-sm text-[#8FA8CF]">
              PC gaming guides, fixes, and tools by Hasaan Gohar.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#B4C4DE]">
          <a
            href={settings.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-white"
          >
            YouTube
          </a>
          {settings.discordUrl && (
            <a
              href={settings.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              Discord
            </a>
          )}
          {settings.instagramUrl && (
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              Instagram
            </a>
          )}
          <a
            href={`mailto:${settings.supportEmail}`}
            className="transition hover:text-white"
          >
            Email
          </a>
          <button
            type="button"
            onClick={onOpenStudio}
            className="cursor-pointer transition hover:text-white"
          >
            Creator Studio
          </button>
        </div>
      </div>

      <div className="border-t border-blue-200/8">
        <div className="mx-auto max-w-6xl px-6 py-5 text-xs text-[#7F97BD]">
          © {new Date().getFullYear()} HasaanXP. Always download software from official links.
        </div>
      </div>
    </footer>
  );
}
