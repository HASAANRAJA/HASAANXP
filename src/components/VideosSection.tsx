import { useMemo, useState } from 'react';
import { ExternalLink, Play, Search } from 'lucide-react';
import { COVER_IMAGES } from '../data/starterData';
import {
  type ResourceItem,
  VIDEO_CATEGORIES,
  type VideoCategory,
  type VideoItem,
} from '../types';

interface VideosSectionProps {
  videos: VideoItem[];
  resources: ResourceItem[];
  youtubeUrl: string;
}

export function VideosSection({
  videos,
  resources,
  youtubeUrl,
}: VideosSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | VideoCategory>('All');
  const [queryText, setQueryText] = useState('');

  const normalizedQuery = queryText.trim().toLowerCase();

  const filtered = useMemo(() => {
    return videos.filter((v) => {
      const matchesCategory = selectedCategory === 'All' || v.category === selectedCategory;
      const matchesQuery =
        normalizedQuery === '' ||
        v.title.toLowerCase().includes(normalizedQuery) ||
        v.summary.toLowerCase().includes(normalizedQuery) ||
        v.category.toLowerCase().includes(normalizedQuery) ||
        v.publishedLabel.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [videos, selectedCategory, normalizedQuery]);

  const matchingFiles = useMemo(() => {
    if (normalizedQuery === '') return [];
    return resources.filter(
      (r) =>
        r.title.toLowerCase().includes(normalizedQuery) ||
        r.description.toLowerCase().includes(normalizedQuery) ||
        r.videoTitle.toLowerCase().includes(normalizedQuery) ||
        r.category.toLowerCase().includes(normalizedQuery),
    );
  }, [resources, normalizedQuery]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <section
      id="videos"
      className="border-y border-blue-200/10 bg-[#081121]"
    >
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              All Channel Videos &amp; Solutions
            </h2>
            <p className="mt-2 max-w-xl text-base text-[#B4C4DE]">
              Search any video, fix, game guide, or file mentioned on @HasaanXP.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-80">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8CA3C7]"
              />
              <input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search video, solution, or file..."
                aria-label="Search videos, solutions, and files"
                className="w-full rounded-2xl border border-blue-200/15 bg-[#0B1528] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#7F97BD] transition focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/25"
              />
            </div>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-blue-300 underline decoration-blue-400/40 underline-offset-4 transition hover:text-white whitespace-nowrap shrink-0"
            >
              View @HasaanXP
            </a>
          </div>
        </div>

        {/* Category filter tabs */}
        <div
          role="tablist"
          aria-label="Filter videos by series"
          className="mt-8 flex flex-wrap items-center gap-2"
        >
          {(['All', ...VIDEO_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#060B16]'
                    : 'border border-blue-200/12 bg-[#0B1528] text-[#B4C4DE] hover:border-blue-300/30 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Matching files / downloads panel shown during active search */}
        {normalizedQuery !== '' && matchingFiles.length > 0 && (
          <div className="mt-8 rounded-3xl border border-blue-400/25 bg-[#0B1528] p-6">
            <p className="text-xs font-semibold text-blue-300">
              Matching files &amp; links ({matchingFiles.length})
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {matchingFiles.map((file) => (
                <a
                  key={file.id}
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200/12 bg-[#060B16]/60 px-4 py-3 transition hover:border-blue-400/45"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {file.title}
                    </p>
                    <p className="truncate text-xs text-[#8FA8CF]">
                      {file.category} · {file.versionOrNote}
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-blue-300"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-blue-200/12 bg-[#0B1528] p-12 text-center">
            <p className="font-display text-lg font-semibold text-white">
              No matching videos found
            </p>
            <p className="mt-2 text-sm text-[#B4C4DE]">
              Try searching for GTA 4, Visual C++, DirectX, Forza, Minecraft, or reset your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setSelectedCategory('All');
              }}
              className="mt-5 cursor-pointer rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {featured && (
              <article className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-3xl border border-blue-200/15 bg-[#0B1528] transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/40 lg:col-span-7">
                <img
                  src={COVER_IMAGES[featured.coverKey] || COVER_IMAGES['pc-setup']}
                  alt={featured.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#060B16]/95 via-[#060B16]/55 to-transparent"
                />
                <div className="relative p-7 sm:p-8">
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-200/90">
                    <span>{featured.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featured.publishedLabel}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                    {featured.title}
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#D0DDF2]">
                    {featured.summary}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={featured.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition duration-150 hover:bg-blue-100 whitespace-nowrap"
                    >
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>Watch Video</span>
                    </a>
                    <a
                      href="#links"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-[#060B16]/60 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15 whitespace-nowrap"
                    >
                      <span>Jump to Files</span>
                    </a>
                  </div>
                </div>
              </article>
            )}

            {rest.length > 0 && (
              <div className="flex flex-col gap-6 lg:col-span-5">
                {rest.slice(0, 2).map((video) => (
                  <article
                    key={video.id}
                    className="group relative flex min-h-[200px] flex-1 flex-col justify-end overflow-hidden rounded-3xl border border-blue-200/15 bg-[#0B1528] transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/40"
                  >
                    <img
                      src={COVER_IMAGES[video.coverKey] || COVER_IMAGES['gpu-benchmark']}
                      alt={video.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#060B16]/95 via-[#060B16]/60 to-[#060B16]/15"
                    />
                    <div className="relative p-6">
                      <div className="flex items-center gap-2 text-xs font-medium text-blue-200/90">
                        <span>{video.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{video.publishedLabel}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-white">
                        {video.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#C8D7EE]">
                        {video.summary}
                      </p>
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white transition hover:text-blue-200"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Watch on YouTube</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {rest.length > 2 && (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.slice(2).map((video) => (
              <article
                key={video.id}
                className="group overflow-hidden rounded-3xl border border-blue-200/12 bg-[#0B1528] transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/40"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#060B16]">
                  <img
                    src={COVER_IMAGES[video.coverKey] || COVER_IMAGES['controller-desk']}
                    alt={video.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#060B16]/70 via-transparent to-transparent"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#8FA8CF]">
                    <span>{video.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{video.publishedLabel}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">
                    {video.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#B4C4DE]">
                    {video.summary}
                  </p>
                  <a
                    href={video.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300 transition hover:text-white"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Watch Video</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
