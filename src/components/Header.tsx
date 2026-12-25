import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  youtubeUrl: string;
  onOpenStudio: () => void;
}

export function Header({ youtubeUrl, onOpenStudio }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeAndRun = (fn?: () => void) => {
    setMobileOpen(false);
    if (fn) fn();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-blue-200/10 bg-[#060B16]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400 rounded-md"
        >
          HasaanXP
        </a>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#B4C4DE]"
        >
          <a
            href="#links"
            className="transition-colors duration-150 hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Links
          </a>
          <a
            href="#videos"
            className="transition-colors duration-150 hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Videos
          </a>
          <a
            href="#specs"
            className="transition-colors duration-150 hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Specs
          </a>
          <a
            href="#support"
            className="transition-colors duration-150 hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Support
          </a>
          <button
            type="button"
            onClick={onOpenStudio}
            className="cursor-pointer transition-colors duration-150 hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400 rounded-md"
          >
            Studio
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#060B16] transition duration-150 hover:bg-blue-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            YouTube
          </a>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200/15 bg-[#0B1528] text-white md:hidden transition hover:bg-[#101D36]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-blue-200/10 bg-[#081121] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#B4C4DE]">
            <a
              href="#links"
              onClick={() => closeAndRun()}
              className="py-2 transition hover:text-white"
            >
              Links
            </a>
            <a
              href="#videos"
              onClick={() => closeAndRun()}
              className="py-2 transition hover:text-white"
            >
              Videos
            </a>
            <a
              href="#specs"
              onClick={() => closeAndRun()}
              className="py-2 transition hover:text-white"
            >
              Specs
            </a>
            <a
              href="#support"
              onClick={() => closeAndRun()}
              className="py-2 transition hover:text-white"
            >
              Support
            </a>
            <button
              type="button"
              onClick={() => closeAndRun(onOpenStudio)}
              className="py-2 text-left transition hover:text-white"
            >
              Studio
            </button>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => closeAndRun()}
              className="mt-2 inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#060B16]"
            >
              Visit YouTube Channel
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
