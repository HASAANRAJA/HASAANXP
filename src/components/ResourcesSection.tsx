import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Search } from 'lucide-react';
import { RESOURCE_CATEGORIES, type ResourceCategory, type ResourceItem } from '../types';

interface ResourcesSectionProps {
  resources: ResourceItem[];
  loading: boolean;
}

export function ResourcesSection({ resources, loading }: ResourcesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ResourceCategory>('All');
  const [queryText, setQueryText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredResources = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return resources.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        q === '' ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.videoTitle.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [resources, selectedCategory, queryText]);

  const handleCopy = async (item: ResourceItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const visibleCategories = useMemo(() => {
    const present = new Set(resources.map((r) => r.category));
    return RESOURCE_CATEGORIES.filter((cat) => present.has(cat));
  }, [resources]);

  return (
    <section id="links" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            Apps & Video Links
          </h2>
          <p className="mt-2 max-w-xl text-base text-[#B4C4DE]">
            Search by app name, game, or the YouTube guide where it was mentioned.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8CA3C7]"
          />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search apps, games, or videos..."
            aria-label="Search resources"
            className="w-full rounded-2xl border border-blue-200/15 bg-[#0B1528] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#7F97BD] transition focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/25"
          />
        </div>
      </div>

      {/* Interactive category filter controls */}
      <div
        role="tablist"
        aria-label="Filter links by category"
        className="mt-8 flex flex-wrap items-center gap-2"
      >
        {(['All', ...visibleCategories] as const).map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                active
                  ? 'bg-white text-[#060B16]'
                  : 'border border-blue-200/12 bg-[#0B1528] text-[#B4C4DE] hover:border-blue-300/30 hover:text-white'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-3xl border border-blue-200/10 bg-[#0B1528]"
            />
          ))}
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-blue-200/12 bg-[#0B1528] p-12 text-center">
          <p className="font-display text-lg font-semibold text-white">
            No matching links found
          </p>
          <p className="mt-2 text-sm text-[#B4C4DE]">
            Try clearing your search or switching to another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQueryText('');
              setSelectedCategory('All');
            }}
            className="mt-5 cursor-pointer rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between rounded-3xl border border-blue-200/12 bg-[#0B1528] p-6 transition duration-200 hover:border-blue-400/40 hover:bg-[#0E1A32]"
              >
                <div>
                  {/* Quiet unboxed metadata line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#8FA8CF]">
                    <span>{item.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    {item.versionOrNote && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.versionOrNote}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B4C4DE]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-blue-200/10 pt-4">
                  {item.videoTitle && (
                    <p className="mb-3 truncate text-xs text-[#94ADCF]">
                      From video:{' '}
                      {item.videoUrl ? (
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-300 underline decoration-blue-400/40 underline-offset-2 transition hover:text-white"
                        >
                          {item.videoTitle}
                        </a>
                      ) : (
                        <span className="text-[#CFE0FA]">{item.videoTitle}</span>
                      )}
                    </p>
                  )}

                  <div className="flex items-center gap-2.5">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#060B16] transition duration-150 hover:bg-blue-100 whitespace-nowrap"
                    >
                      <span>Open Link</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      aria-label={`Copy link for ${item.title}`}
                      className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-blue-200/15 bg-[#060B16]/50 text-[#CFE0FA] transition hover:border-blue-300/40 hover:text-white"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-blue-300" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
