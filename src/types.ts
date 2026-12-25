export const RESOURCE_CATEGORIES = [
  'Tools & Apps',
  'Fixes & Patches',
  'Game Guides',
  'Drivers & Runtimes',
  'Benchmarks',
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export const PLATFORMS = [
  'Windows',
  'Steam',
  'Web',
  'Cross-Platform',
] as const;

export type PlatformType = (typeof PLATFORMS)[number];

export const VIDEO_CATEGORIES = [
  'Troubleshooting',
  'Steam Guides',
  'Benchmarks',
  'PC Optimization',
] as const;

export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];

export const COVER_KEYS = [
  'pc-setup',
  'gpu-benchmark',
  'controller-desk',
  'hero-studio',
] as const;

export type CoverKey = (typeof COVER_KEYS)[number];

export const REQUEST_TYPES = [
  'Missing Link',
  'Broken Link',
  'App Suggestion',
  'Video Idea',
] as const;

export type RequestType = (typeof REQUEST_TYPES)[number];

export type RequestStatus = 'pending' | 'reviewed' | 'done';

export const ADMIN_EMAIL = 'hassaanmafia@gmail.com';
export const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/@HasaanXP';

export const LIMITS = {
  titleMin: 2,
  titleMax: 100,
  descriptionMin: 8,
  descriptionMax: 400,
  urlMax: 500,
  videoTitleMax: 120,
  videoSummaryMax: 320,
  noteMax: 60,
  publishedLabelMax: 40,
  requestTopicMax: 100,
  requestDetailsMax: 500,
  displayNameMax: 60,
  emailMax: 120,
} as const;

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  url: string;
  category: ResourceCategory;
  platform: PlatformType;
  videoTitle: string;
  videoUrl: string;
  versionOrNote: string;
  featured: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VideoItem {
  id: string;
  title: string;
  summary: string;
  youtubeUrl: string;
  coverKey: CoverKey;
  category: VideoCategory;
  publishedLabel: string;
  featured: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LinkRequestItem {
  id: string;
  topic: string;
  details: string;
  requestType: RequestType;
  displayName: string;
  status: RequestStatus;
  submitterId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  youtubeUrl: string;
  discordUrl: string;
  instagramUrl: string;
  supportEmail: string;
  updatedAt?: unknown;
}

export function isValidHttpUrl(value: string): boolean {
  return /^https?:\/\/.+/.test(value.trim()) && value.trim().length <= LIMITS.urlMax;
}

export function isValidOptionalHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === '' || isValidHttpUrl(trimmed);
}

export function isValidDocId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const stamp = Date.now().toString(36);
  return `${prefix}-${stamp}-${rand}`;
}
