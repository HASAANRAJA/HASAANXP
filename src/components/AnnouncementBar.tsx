const QUOTE_LEAD =
  'I am a fan of Umar ibn al-Khattab (RA), who told the Emperor of Rome:';
const QUOTE_HIGHLIGHT = "'I do not plead, I command.'";

export function AnnouncementBar() {
  return (
    <div
      role="region"
      aria-label="Creator quote announcement"
      className="announcement-fade-in relative z-50 w-full overflow-hidden border-b border-blue-400/75 bg-[#071124] px-4 py-2 shadow-[0_1px_14px_rgba(59,130,246,0.5)]"
    >
      {/* Subtle center blue sheen along the 1px bottom border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-300 to-transparent"
      />

      {/* Desktop & tablet: single centered horizontal line */}
      <div className="hidden min-h-[22px] items-center justify-center md:flex">
        <p className="whitespace-nowrap text-center font-sans text-[12px] font-medium leading-tight tracking-[0.015em] text-[#edf3ff] lg:text-[13.5px]">
          <span>&ldquo;{QUOTE_LEAD} </span>
          <span className="font-semibold text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.4)]">
            {QUOTE_HIGHLIGHT}
          </span>
          <span>&rdquo;</span>
        </p>
      </div>

      {/* Mobile: smooth horizontal news ticker (falls back to clean wrapped 11px text when reduced motion is enabled) */}
      <div className="flex min-h-[20px] items-center md:hidden">
        <div className="announcement-ticker-viewport w-full overflow-hidden">
          <div className="announcement-ticker-track flex w-max items-center whitespace-nowrap text-[11px] font-medium leading-tight tracking-[0.015em] text-[#edf3ff]">
            <span className="inline-flex shrink-0 items-center pr-12">
              &ldquo;{QUOTE_LEAD}&nbsp;
              <span className="font-semibold text-blue-400">
                {QUOTE_HIGHLIGHT}
              </span>
              &rdquo;
            </span>
            <span
              aria-hidden="true"
              className="announcement-ticker-clone inline-flex shrink-0 items-center pr-12"
            >
              <span className="mr-12 text-blue-400/60">&bull;</span>
              &ldquo;{QUOTE_LEAD}&nbsp;
              <span className="font-semibold text-blue-400">
                {QUOTE_HIGHLIGHT}
              </span>
              &rdquo;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
