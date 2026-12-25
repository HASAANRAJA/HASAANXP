import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { Check, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react';
import { STARTER_RESOURCES, STARTER_VIDEOS } from '../data/starterData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  COVER_KEYS,
  type CoverKey,
  isValidHttpUrl,
  isValidOptionalHttpUrl,
  LIMITS,
  type LinkRequestItem,
  makeSafeId,
  PLATFORMS,
  type PlatformType,
  type RequestStatus,
  RESOURCE_CATEGORIES,
  type ResourceCategory,
  type ResourceItem,
  type SiteSettings,
  VIDEO_CATEGORIES,
  type VideoCategory,
  type VideoItem,
} from '../types';

export type StudioTab = 'links' | 'videos' | 'socials' | 'requests';

interface StudioModalProps {
  open: boolean;
  initialTab: StudioTab;
  user: User | null;
  isAdmin: boolean;
  resources: ResourceItem[];
  videos: VideoItem[];
  requests: LinkRequestItem[];
  settings: SiteSettings;
  usingStarterData: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefresh: () => Promise<void>;
}

const COVER_LABELS: Record<CoverKey, string> = {
  'pc-setup': 'Midnight Racing Highway',
  'gpu-benchmark': 'Nordic Adventure World',
  'controller-desk': 'Controller & Keyboard',
  'hero-studio': 'Blue Gaming Lounge',
};

export function StudioModal({
  open,
  initialTab,
  user,
  isAdmin,
  resources,
  videos,
  requests,
  settings,
  usingStarterData,
  onClose,
  onSignIn,
  onSignOut,
  onRefresh,
}: StudioModalProps) {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Resource form state
  const [editingResId, setEditingResId] = useState<string | null>(null);
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resCategory, setResCategory] = useState<ResourceCategory>('Tools & Apps');
  const [resPlatform, setResPlatform] = useState<PlatformType>('Windows');
  const [resVideoTitle, setResVideoTitle] = useState('');
  const [resVideoUrl, setResVideoUrl] = useState('');
  const [resNote, setResNote] = useState('Official Link');
  const [resFeatured, setResFeatured] = useState(true);

  // Video form state
  const [editingVidId, setEditingVidId] = useState<string | null>(null);
  const [vidTitle, setVidTitle] = useState('');
  const [vidSummary, setVidSummary] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidCover, setVidCover] = useState<CoverKey>('pc-setup');
  const [vidCategory, setVidCategory] = useState<VideoCategory>('Troubleshooting');
  const [vidLabel, setVidLabel] = useState('Guide');
  const [vidFeatured, setVidFeatured] = useState(false);

  // Settings form state
  const [setYoutube, setSetYoutube] = useState(settings.youtubeUrl);
  const [setDiscord, setSetDiscord] = useState(settings.discordUrl);
  const [setInstagram, setSetInstagram] = useState(settings.instagramUrl);
  const [setEmail, setSetEmail] = useState(settings.supportEmail);

  // Sync tab when opened with a different initial tab
  const [lastOpen, setLastOpen] = useState(false);
  if (open && !lastOpen) {
    setLastOpen(true);
    setTab(initialTab);
    setSetYoutube(settings.youtubeUrl);
    setSetDiscord(settings.discordUrl);
    setSetInstagram(settings.instagramUrl);
    setSetEmail(settings.supportEmail);
    setNotice(null);
  } else if (!open && lastOpen) {
    setLastOpen(false);
  }

  if (!open) return null;

  const resetResourceForm = () => {
    setEditingResId(null);
    setResTitle('');
    setResDesc('');
    setResUrl('');
    setResCategory('Tools & Apps');
    setResPlatform('Windows');
    setResVideoTitle('');
    setResVideoUrl('');
    setResNote('Official Link');
    setResFeatured(true);
  };

  const resetVideoForm = () => {
    setEditingVidId(null);
    setVidTitle('');
    setVidSummary('');
    setVidUrl('');
    setVidCover('pc-setup');
    setVidCategory('Troubleshooting');
    setVidLabel('Guide');
    setVidFeatured(false);
  };

  const loadResourceForEdit = (item: ResourceItem) => {
    setEditingResId(item.id);
    setResTitle(item.title);
    setResDesc(item.description);
    setResUrl(item.url);
    setResCategory(item.category);
    setResPlatform(item.platform);
    setResVideoTitle(item.videoTitle);
    setResVideoUrl(item.videoUrl);
    setResNote(item.versionOrNote);
    setResFeatured(item.featured);
    setNotice(null);
  };

  const loadVideoForEdit = (item: VideoItem) => {
    setEditingVidId(item.id);
    setVidTitle(item.title);
    setVidSummary(item.summary);
    setVidUrl(item.youtubeUrl);
    setVidCover(item.coverKey);
    setVidCategory(item.category);
    setVidLabel(item.publishedLabel);
    setVidFeatured(item.featured);
    setNotice(null);
  };

  const handleSeedStarterPack = async () => {
    if (!user || !isAdmin) return;
    setBusy(true);
    setNotice(null);
    try {
      const batch = writeBatch(db);
      for (const item of STARTER_RESOURCES) {
        batch.set(doc(db, 'resources', item.id), {
          title: item.title,
          description: item.description,
          url: item.url,
          category: item.category,
          platform: item.platform,
          videoTitle: item.videoTitle,
          videoUrl: item.videoUrl,
          versionOrNote: item.versionOrNote,
          featured: item.featured,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const vid of STARTER_VIDEOS) {
        batch.set(doc(db, 'videos', vid.id), {
          title: vid.title,
          summary: vid.summary,
          youtubeUrl: vid.youtubeUrl,
          coverKey: vid.coverKey,
          category: vid.category,
          publishedLabel: vid.publishedLabel,
          featured: vid.featured,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'site'), {
        youtubeUrl: settings.youtubeUrl,
        discordUrl: settings.discordUrl,
        instagramUrl: settings.instagramUrl,
        supportEmail: settings.supportEmail,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await onRefresh();
      setNotice({ kind: 'ok', text: 'All video links, Discord, and Instagram saved to your live database.' });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not import starter pack.' });
      handleFirestoreError(error, OperationType.WRITE, 'resources/starter-batch');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveResource = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setNotice(null);

    const title = resTitle.trim();
    const description = resDesc.trim();
    const url = resUrl.trim();
    const videoTitle = resVideoTitle.trim().slice(0, LIMITS.videoTitleMax);
    const videoUrl = resVideoUrl.trim();
    const versionOrNote = resNote.trim().slice(0, LIMITS.noteMax);

    if (title.length < LIMITS.titleMin || description.length < LIMITS.descriptionMin) {
      setNotice({ kind: 'err', text: 'Title and description are required (at least 8 chars for description).' });
      return;
    }
    if (!isValidHttpUrl(url)) {
      setNotice({ kind: 'err', text: 'Link URL must start with https:// or http://.' });
      return;
    }
    if (!isValidOptionalHttpUrl(videoUrl)) {
      setNotice({ kind: 'err', text: 'Video URL must be empty or start with https://.' });
      return;
    }

    const docId = editingResId && !usingStarterData ? editingResId : makeSafeId('res');
    setBusy(true);
    try {
      if (editingResId && !usingStarterData) {
        await updateDoc(doc(db, 'resources', docId), {
          title,
          description,
          url,
          category: resCategory,
          platform: resPlatform,
          videoTitle,
          videoUrl,
          versionOrNote,
          featured: resFeatured,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'resources', docId), {
          title,
          description,
          url,
          category: resCategory,
          platform: resPlatform,
          videoTitle,
          videoUrl,
          versionOrNote,
          featured: resFeatured,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      resetResourceForm();
      await onRefresh();
      setNotice({ kind: 'ok', text: editingResId ? 'Link updated live.' : 'Link published live.' });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not save link.' });
      handleFirestoreError(error, OperationType.WRITE, `resources/${docId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!user || !isAdmin || usingStarterData) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'resources', id));
      await onRefresh();
      setNotice({ kind: 'ok', text: 'Link removed.' });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not delete link.' });
      handleFirestoreError(error, OperationType.DELETE, `resources/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVideo = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setNotice(null);

    const title = vidTitle.trim();
    const summary = vidSummary.trim();
    const youtubeUrl = vidUrl.trim();
    const publishedLabel = vidLabel.trim().slice(0, LIMITS.publishedLabelMax) || 'Guide';

    if (title.length < 3 || summary.length < 8) {
      setNotice({ kind: 'err', text: 'Enter a video title and short summary.' });
      return;
    }
    if (!isValidHttpUrl(youtubeUrl)) {
      setNotice({ kind: 'err', text: 'YouTube URL must start with https://.' });
      return;
    }

    const docId = editingVidId && !usingStarterData ? editingVidId : makeSafeId('vid');
    setBusy(true);
    try {
      if (editingVidId && !usingStarterData) {
        await updateDoc(doc(db, 'videos', docId), {
          title,
          summary,
          youtubeUrl,
          coverKey: vidCover,
          category: vidCategory,
          publishedLabel,
          featured: vidFeatured,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'videos', docId), {
          title,
          summary,
          youtubeUrl,
          coverKey: vidCover,
          category: vidCategory,
          publishedLabel,
          featured: vidFeatured,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      resetVideoForm();
      await onRefresh();
      setNotice({ kind: 'ok', text: editingVidId ? 'Video updated live.' : 'Video published live.' });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not save video.' });
      handleFirestoreError(error, OperationType.WRITE, `videos/${docId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!user || !isAdmin || usingStarterData) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'videos', id));
      await onRefresh();
      setNotice({ kind: 'ok', text: 'Video removed.' });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not delete video.' });
      handleFirestoreError(error, OperationType.DELETE, `videos/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setNotice(null);

    const youtubeUrl = setYoutube.trim();
    const discordUrl = setDiscord.trim();
    const instagramUrl = setInstagram.trim();
    const supportEmail = setEmail.trim();

    if (!isValidHttpUrl(youtubeUrl)) {
      setNotice({ kind: 'err', text: 'YouTube channel URL must start with https://.' });
      return;
    }
    if (!isValidOptionalHttpUrl(discordUrl)) {
      setNotice({ kind: 'err', text: 'Discord link must be empty or start with https://.' });
      return;
    }
    if (!isValidOptionalHttpUrl(instagramUrl)) {
      setNotice({ kind: 'err', text: 'Instagram link must be empty or start with https://.' });
      return;
    }
    if (supportEmail.length < 3 || supportEmail.length > LIMITS.emailMax) {
      setNotice({ kind: 'err', text: 'Enter a valid support email address.' });
      return;
    }

    setBusy(true);
    try {
      await setDoc(doc(db, 'settings', 'site'), {
        youtubeUrl,
        discordUrl,
        instagramUrl,
        supportEmail,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      setNotice({ kind: 'ok', text: 'Support and social links updated live.' });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not save channel settings.' });
      handleFirestoreError(error, OperationType.WRITE, 'settings/site');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateRequestStatus = async (reqId: string, status: RequestStatus) => {
    if (!user || !isAdmin) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'requests', reqId), {
        status,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      setNotice({ kind: 'ok', text: `Request marked as ${status}.` });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not update request.' });
      handleFirestoreError(error, OperationType.UPDATE, `requests/${reqId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRequest = async (reqId: string) => {
    if (!user || !isAdmin) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'requests', reqId));
      await onRefresh();
      setNotice({ kind: 'ok', text: 'Request deleted.' });
    } catch (error) {
      setNotice({ kind: 'err', text: 'Could not delete request.' });
      handleFirestoreError(error, OperationType.DELETE, `requests/${reqId}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Creator Studio"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050C]/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-blue-200/15 bg-[#081121] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-200/12 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Creator Studio</h2>
            <p className="text-xs text-[#8FA8CF]">
              Manage HasaanXP links, videos, and Discord / Instagram / Email contacts.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200/15 px-3 py-1.5 text-xs font-medium text-[#CFE0FA] transition hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Creator Studio"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-blue-200/15 bg-[#0B1528] text-white transition hover:bg-[#101D36]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!user ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-display text-2xl font-bold text-white">
                Sign in to manage your site
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B4C4DE]">
                Use your creator Google account to add or edit video links, paste your Discord & Instagram DM links, and review viewer requests.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="mt-6 cursor-pointer rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100"
              >
                Continue with Google
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-display text-xl font-semibold text-white">
                Creator access required
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B4C4DE]">
                Signed in as {user.email}. Only the channel owner can edit links and site settings. You can still submit link requests in the Support section.
              </p>
            </div>
          ) : (
            <>
              {/* Starter pack banner / sync option */}
              <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-400/25 bg-blue-500/10 p-4 sm:flex-row sm:items-center">
                <p className="text-sm text-blue-100">
                  {usingStarterData
                    ? 'Your live database is currently empty. Save the full HasaanXP link pack (including Visual C++, DirectX, GTA 4 Fix, Discord, and Instagram) now.'
                    : 'Push the latest Visual C++, DirectX, GTA 4 Fix file, and channel videos into your live database without deleting custom links.'}
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSeedStarterPack}
                  className="shrink-0 cursor-pointer rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#060B16] transition hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap"
                >
                  {usingStarterData ? 'Save Starter Pack' : 'Sync Latest Links'}
                </button>
              </div>

              {/* Tabs */}
              <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-blue-200/12 pb-4">
                {(
                  [
                    ['links', 'Links & Apps'],
                    ['videos', 'Videos'],
                    ['socials', 'Support & Socials'],
                    ['requests', `Requests (${requests.length})`],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      setNotice(null);
                    }}
                    className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition whitespace-nowrap ${
                      tab === id
                        ? 'bg-white text-[#060B16]'
                        : 'border border-blue-200/12 bg-[#0B1528] text-[#B4C4DE] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {notice && (
                <p
                  role="status"
                  className={`mb-5 rounded-xl border px-4 py-2.5 text-sm ${
                    notice.kind === 'ok'
                      ? 'border-blue-400/30 bg-blue-500/10 text-blue-100'
                      : 'border-rose-400/30 bg-rose-500/10 text-rose-100'
                  }`}
                >
                  {notice.text}
                </p>
              )}

              {/* Tab 1: Links & Apps */}
              {tab === 'links' && (
                <div className="space-y-8">
                  <form
                    onSubmit={handleSaveResource}
                    className="space-y-4 rounded-2xl border border-blue-200/12 bg-[#0B1528] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-semibold text-white">
                        {editingResId ? 'Edit Link' : 'Add New App or Link'}
                      </h3>
                      {editingResId && (
                        <button
                          type="button"
                          onClick={resetResourceForm}
                          className="cursor-pointer text-xs text-blue-300 hover:text-white"
                        >
                          Cancel edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        maxLength={LIMITS.titleMax}
                        value={resTitle}
                        onChange={(e) => setResTitle(e.target.value)}
                        placeholder="App or resource name"
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                      <input
                        type="url"
                        required
                        maxLength={LIMITS.urlMax}
                        value={resUrl}
                        onChange={(e) => setResUrl(e.target.value)}
                        placeholder="https://official-link.com"
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>

                    <textarea
                      required
                      rows={2}
                      maxLength={LIMITS.descriptionMax}
                      value={resDesc}
                      onChange={(e) => setResDesc(e.target.value)}
                      placeholder="Short description of what this tool or fix does..."
                      className="w-full rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <select
                        value={resCategory}
                        onChange={(e) => setResCategory(e.target.value as ResourceCategory)}
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                      >
                        {RESOURCE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        value={resPlatform}
                        onChange={(e) => setResPlatform(e.target.value as PlatformType)}
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                      >
                        {PLATFORMS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        maxLength={LIMITS.noteMax}
                        value={resNote}
                        onChange={(e) => setResNote(e.target.value)}
                        placeholder="Short note (e.g. Open Source)"
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        maxLength={LIMITS.videoTitleMax}
                        value={resVideoTitle}
                        onChange={(e) => setResVideoTitle(e.target.value)}
                        placeholder="Video title (optional)"
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                      <input
                        type="url"
                        maxLength={LIMITS.urlMax}
                        value={resVideoUrl}
                        onChange={(e) => setResVideoUrl(e.target.value)}
                        placeholder="YouTube video link (optional)"
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-[#B4C4DE]">
                        <input
                          type="checkbox"
                          checked={resFeatured}
                          onChange={(e) => setResFeatured(e.target.checked)}
                          className="h-4 w-4 rounded border-blue-300/30 bg-[#060B16]"
                        />
                        <span>Highlight link</span>
                      </label>
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100 disabled:opacity-60"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{editingResId ? 'Save Changes' : 'Publish Link'}</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {resources.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-blue-200/10 bg-[#0B1528]/70 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                          <p className="truncate text-xs text-[#8FA8CF]">
                            {item.category} · {item.platform} · {item.url}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => loadResourceForEdit(item)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200/15 px-3 py-1.5 text-xs text-[#CFE0FA] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          {!usingStarterData && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteResource(item.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-400/20 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Videos */}
              {tab === 'videos' && (
                <div className="space-y-8">
                  <form
                    onSubmit={handleSaveVideo}
                    className="space-y-4 rounded-2xl border border-blue-200/12 bg-[#0B1528] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-semibold text-white">
                        {editingVidId ? 'Edit Video' : 'Feature a YouTube Video'}
                      </h3>
                      {editingVidId && (
                        <button
                          type="button"
                          onClick={resetVideoForm}
                          className="cursor-pointer text-xs text-blue-300 hover:text-white"
                        >
                          Cancel edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        maxLength={LIMITS.videoTitleMax}
                        value={vidTitle}
                        onChange={(e) => setVidTitle(e.target.value)}
                        placeholder="Video title"
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                      <input
                        type="url"
                        required
                        maxLength={LIMITS.urlMax}
                        value={vidUrl}
                        onChange={(e) => setVidUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>

                    <textarea
                      required
                      rows={2}
                      maxLength={LIMITS.videoSummaryMax}
                      value={vidSummary}
                      onChange={(e) => setVidSummary(e.target.value)}
                      placeholder="Short summary of what this video solves..."
                      className="w-full rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <select
                        value={vidCategory}
                        onChange={(e) => setVidCategory(e.target.value as VideoCategory)}
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                      >
                        {VIDEO_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        value={vidCover}
                        onChange={(e) => setVidCover(e.target.value as CoverKey)}
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                      >
                        {COVER_KEYS.map((k) => (
                          <option key={k} value={k}>{COVER_LABELS[k]}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        maxLength={LIMITS.publishedLabelMax}
                        value={vidLabel}
                        onChange={(e) => setVidLabel(e.target.value)}
                        placeholder="Label (e.g. Fix Guide)"
                        className="rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-[#B4C4DE]">
                        <input
                          type="checkbox"
                          checked={vidFeatured}
                          onChange={(e) => setVidFeatured(e.target.checked)}
                          className="h-4 w-4 rounded border-blue-300/30 bg-[#060B16]"
                        />
                        <span>Feature as lead card</span>
                      </label>
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100 disabled:opacity-60"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{editingVidId ? 'Save Video' : 'Publish Video'}</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {videos.map((v) => (
                      <div
                        key={v.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-blue-200/10 bg-[#0B1528]/70 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{v.title}</p>
                          <p className="truncate text-xs text-[#8FA8CF]">
                            {v.category} · {v.publishedLabel}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => loadVideoForEdit(v)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200/15 px-3 py-1.5 text-xs text-[#CFE0FA] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          {!usingStarterData && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteVideo(v.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-400/20 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Support & Socials */}
              {tab === 'socials' && (
                <form
                  onSubmit={handleSaveSettings}
                  className="space-y-5 rounded-2xl border border-blue-200/12 bg-[#0B1528] p-6"
                >
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      Direct Support & Channel Links
                    </h3>
                    <p className="mt-1 text-xs text-[#8FA8CF]">
                      Paste your Discord invite, Instagram profile/DM link, and support email. Updates appear immediately across the website.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="set-discord" className="mb-1.5 block text-xs font-medium text-[#B4C4DE]">
                        Discord invite URL
                      </label>
                      <input
                        id="set-discord"
                        type="url"
                        maxLength={LIMITS.urlMax}
                        value={setDiscord}
                        onChange={(e) => setSetDiscord(e.target.value)}
                        placeholder="https://discord.gg/your-invite"
                        className="w-full rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-ig" className="mb-1.5 block text-xs font-medium text-[#B4C4DE]">
                        Instagram profile or DM URL
                      </label>
                      <input
                        id="set-ig"
                        type="url"
                        maxLength={LIMITS.urlMax}
                        value={setInstagram}
                        onChange={(e) => setSetInstagram(e.target.value)}
                        placeholder="https://instagram.com/yourhandle"
                        className="w-full rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-email" className="mb-1.5 block text-xs font-medium text-[#B4C4DE]">
                        Support Email
                      </label>
                      <input
                        id="set-email"
                        type="email"
                        required
                        maxLength={LIMITS.emailMax}
                        value={setEmail}
                        onChange={(e) => setSetEmail(e.target.value)}
                        className="w-full rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-yt" className="mb-1.5 block text-xs font-medium text-[#B4C4DE]">
                        YouTube Channel URL
                      </label>
                      <input
                        id="set-yt"
                        type="url"
                        required
                        maxLength={LIMITS.urlMax}
                        value={setYoutube}
                        onChange={(e) => setSetYoutube(e.target.value)}
                        className="w-full rounded-xl border border-blue-200/15 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100 disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" />
                      <span>Save Support Links</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 4: Requests */}
              {tab === 'requests' && (
                <div className="space-y-3">
                  {requests.length === 0 ? (
                    <div className="rounded-2xl border border-blue-200/12 bg-[#0B1528] p-10 text-center">
                      <p className="text-sm text-[#B4C4DE]">
                        No viewer requests yet. Missing or broken link reports will show up here.
                      </p>
                    </div>
                  ) : (
                    requests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-2xl border border-blue-200/12 bg-[#0B1528] p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-blue-200/90">
                              {req.requestType} · {req.displayName} · <span className="capitalize">{req.status}</span>
                            </p>
                            <h4 className="mt-1 font-display text-base font-semibold text-white">
                              {req.topic}
                            </h4>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#B4C4DE]">
                              {req.details}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <select
                              aria-label={`Status for ${req.topic}`}
                              value={req.status}
                              disabled={busy}
                              onChange={(e) =>
                                handleUpdateRequestStatus(req.id, e.target.value as RequestStatus)
                              }
                              className="rounded-lg border border-blue-200/15 bg-[#060B16] px-2.5 py-1.5 text-xs text-white"
                            >
                              <option value="pending">Pending</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="done">Done</option>
                            </select>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteRequest(req.id)}
                              aria-label={`Delete request ${req.topic}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-rose-400/20 text-rose-200 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
