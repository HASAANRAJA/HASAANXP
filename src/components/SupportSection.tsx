import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowUpRight, Instagram, Mail, MessageSquare } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  LIMITS,
  makeSafeId,
  REQUEST_TYPES,
  type LinkRequestItem,
  type RequestType,
  type SiteSettings,
} from '../types';

interface SupportSectionProps {
  settings: SiteSettings;
  user: User | null;
  myRequests: LinkRequestItem[];
  onSignIn: () => Promise<void>;
  onRequestCreated: (req: LinkRequestItem) => void;
  onOpenStudioSocials: () => void;
  isAdmin: boolean;
}

export function SupportSection({
  settings,
  user,
  myRequests,
  onSignIn,
  onRequestCreated,
  onOpenStudioSocials,
  isAdmin,
}: SupportSectionProps) {
  const [requestType, setRequestType] = useState<RequestType>('Missing Link');
  const [topic, setTopic] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!user) {
      await onSignIn();
      return;
    }

    const cleanTopic = topic.trim();
    const cleanDetails = details.trim();
    if (cleanTopic.length < 3 || cleanTopic.length > LIMITS.requestTopicMax) {
      setFeedback({ kind: 'error', text: 'Enter a short topic between 3 and 100 characters.' });
      return;
    }
    if (cleanDetails.length < 8 || cleanDetails.length > LIMITS.requestDetailsMax) {
      setFeedback({ kind: 'error', text: 'Add a few details (8 to 500 characters) so Hasaan can help.' });
      return;
    }

    const safeDisplayName = (user.displayName || 'Viewer').trim().slice(0, LIMITS.displayNameMax) || 'Viewer';
    const requestId = makeSafeId('req');
    setSubmitting(true);

    try {
      await setDoc(doc(db, 'requests', requestId), {
        topic: cleanTopic,
        details: cleanDetails,
        requestType,
        displayName: safeDisplayName,
        status: 'pending',
        submitterId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      onRequestCreated({
        id: requestId,
        topic: cleanTopic,
        details: cleanDetails,
        requestType,
        displayName: safeDisplayName,
        status: 'pending',
        submitterId: user.uid,
      });

      setTopic('');
      setDetails('');
      setFeedback({ kind: 'success', text: 'Sent. Your request is now visible in Hasaan’s inbox.' });
    } catch (error) {
      setFeedback({ kind: 'error', text: 'Could not send request. Please try again.' });
      handleFirestoreError(error, OperationType.CREATE, `requests/${requestId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="support" className="mx-auto max-w-6xl px-6 py-20">
      <div>
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
          Need Help? Reach Out Directly
        </h2>
        <p className="mt-2 max-w-2xl text-base text-[#B4C4DE]">
          Stuck on a game error, missing link, or PC tweak? Use any of the direct support channels below or send a quick request.
        </p>
      </div>

      {/* 3 smooth rounded contact cards: Discord, Instagram DM, Email */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Discord */}
        <div className="flex flex-col justify-between rounded-3xl border border-blue-200/12 bg-[#0B1528] p-7 transition duration-200 hover:border-blue-400/40">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold text-white">
              Discord Community
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B4C4DE]">
              Fastest place to ask troubleshooting questions, share screenshots, and get help from Hasaan and other viewers.
            </p>
          </div>
          <div className="mt-6">
            {settings.discordUrl ? (
              <a
                href={settings.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100"
              >
                <span>Join Discord</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : isAdmin ? (
              <button
                type="button"
                onClick={onOpenStudioSocials}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-300/30 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-200 transition hover:bg-blue-500/20"
              >
                Add Discord Link in Studio
              </button>
            ) : (
              <span className="inline-flex w-full items-center justify-center rounded-xl border border-blue-200/12 bg-[#060B16]/40 px-4 py-2.5 text-sm font-medium text-[#8FA8CF]">
                Invite link coming soon
              </span>
            )}
          </div>
        </div>

        {/* Instagram DM */}
        <div className="flex flex-col justify-between rounded-3xl border border-blue-200/12 bg-[#0B1528] p-7 transition duration-200 hover:border-blue-400/40">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300">
              <Instagram className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold text-white">
              Instagram DM
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B4C4DE]">
              Send a quick direct message for short questions, collaboration ideas, or checking when a new guide drops.
            </p>
          </div>
          <div className="mt-6">
            {settings.instagramUrl ? (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100"
              >
                <span>Message on Instagram</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : isAdmin ? (
              <button
                type="button"
                onClick={onOpenStudioSocials}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-300/30 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-200 transition hover:bg-blue-500/20"
              >
                Add Instagram Link in Studio
              </button>
            ) : (
              <span className="inline-flex w-full items-center justify-center rounded-xl border border-blue-200/12 bg-[#060B16]/40 px-4 py-2.5 text-sm font-medium text-[#8FA8CF]">
                Instagram handle coming soon
              </span>
            )}
          </div>
        </div>

        {/* Email Support */}
        <div className="flex flex-col justify-between rounded-3xl border border-blue-200/12 bg-[#0B1528] p-7 transition duration-200 hover:border-blue-400/40">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold text-white">
              Email Support
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B4C4DE]">
              Best for detailed PC error logs, business inquiries, or reaching out directly without social media.
            </p>
            <p className="mt-3 truncate font-mono text-xs text-blue-200/90">
              {settings.supportEmail}
            </p>
          </div>
          <div className="mt-6">
            <a
              href={`mailto:${settings.supportEmail}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100"
            >
              <span>Send Email</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Viewer link request form */}
      <div className="mt-10 grid grid-cols-1 gap-8 rounded-3xl border border-blue-200/12 bg-[#081121] p-7 lg:grid-cols-12 lg:p-10">
        <div className="lg:col-span-5">
          <h3 className="font-display text-2xl font-bold tracking-tight text-white">
            Request a Link or Report an Issue
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#B4C4DE]">
            Can&apos;t find a tool mentioned in an older video, or spotted a dead link? Send a quick note directly to the channel inbox.
          </p>

          {myRequests.length > 0 && (
            <div className="mt-6 border-t border-blue-200/10 pt-5">
              <p className="text-xs font-semibold text-blue-200">
                Your recent submissions
              </p>
              <ul className="mt-3 space-y-2.5">
                {myRequests.slice(0, 3).map((req) => (
                  <li
                    key={req.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="truncate text-white">{req.topic}</span>
                    <span className="shrink-0 text-xs font-medium capitalize text-[#94ADCF]">
                      {req.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="req-type"
                className="mb-1.5 block text-xs font-medium text-[#B4C4DE]"
              >
                Request type
              </label>
              <select
                id="req-type"
                value={requestType}
                onChange={(e) => setRequestType(e.target.value as RequestType)}
                className="w-full rounded-xl border border-blue-200/15 bg-[#0B1528] px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/25"
              >
                {REQUEST_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="req-topic"
                className="mb-1.5 block text-xs font-medium text-[#B4C4DE]"
              >
                Game, app, or video title
              </label>
              <input
                id="req-topic"
                type="text"
                maxLength={LIMITS.requestTopicMax}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. GTA IV patch link"
                className="w-full rounded-xl border border-blue-200/15 bg-[#0B1528] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/25"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="req-details"
              className="mb-1.5 block text-xs font-medium text-[#B4C4DE]"
            >
              Details
            </label>
            <textarea
              id="req-details"
              rows={3}
              maxLength={LIMITS.requestDetailsMax}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Tell Hasaan which link you need or what error you hit..."
              className="w-full rounded-xl border border-blue-200/15 bg-[#0B1528] px-3.5 py-2.5 text-sm text-white placeholder-[#7F97BD] focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/25"
              required
            />
          </div>

          {feedback && (
            <p
              role="status"
              className={`text-sm font-medium ${
                feedback.kind === 'success' ? 'text-blue-300' : 'text-rose-300'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="text-xs text-[#8FA8CF]">
              {user ? `Signed in as ${user.displayName || 'Viewer'}` : 'Sign in with Google to prevent spam.'}
            </p>
            {user ? (
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap"
              >
                {submitting ? 'Sending...' : 'Send Request'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="cursor-pointer rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-100 whitespace-nowrap"
              >
                Sign in to Send
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
