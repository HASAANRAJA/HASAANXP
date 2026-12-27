import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { AboutCreator } from './components/AboutCreator';
import { AnnouncementBar } from './components/AnnouncementBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ResourcesSection } from './components/ResourcesSection';
import { SetupSpecsSection } from './components/SetupSpecsSection';
import { StudioModal, type StudioTab } from './components/StudioModal';
import { SupportSection } from './components/SupportSection';
import { VideosSection } from './components/VideosSection';
import {
  DEFAULT_SITE_SETTINGS,
  STARTER_RESOURCES,
  STARTER_VIDEOS,
} from './data/starterData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import {
  ADMIN_EMAIL,
  type LinkRequestItem,
  RESOURCE_CATEGORIES,
  type ResourceItem,
  type SiteSettings,
  VIDEO_CATEGORIES,
  type VideoItem,
} from './types';

function AppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [requests, setRequests] = useState<LinkRequestItem[]>([]);
  const [usingStarterData, setUsingStarterData] = useState(false);
  const [loading, setLoading] = useState(true);

  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('links');

  // Startup connection check & auth listener
  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdmin(adminSnap.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public catalog & settings from Firestore
  const loadPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [resSnap, vidSnap, setSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, 'resources'),
            where('category', 'in', [...RESOURCE_CATEGORIES]),
            limit(60),
          ),
        ),
        getDocs(
          query(
            collection(db, 'videos'),
            where('category', 'in', [...VIDEO_CATEGORIES]),
            limit(30),
          ),
        ),
        getDoc(doc(db, 'settings', 'site')),
      ]);

      if (setSnap.exists()) {
        const data = setSnap.data() as Partial<SiteSettings>;
        setSettings({
          youtubeUrl: data.youtubeUrl || DEFAULT_SITE_SETTINGS.youtubeUrl,
          discordUrl: data.discordUrl || DEFAULT_SITE_SETTINGS.discordUrl,
          instagramUrl: data.instagramUrl || DEFAULT_SITE_SETTINGS.instagramUrl,
          supportEmail: data.supportEmail || DEFAULT_SITE_SETTINGS.supportEmail,
        });
      }

      if (resSnap.empty && vidSnap.empty) {
        setUsingStarterData(true);
        setResources(
          STARTER_RESOURCES.map((item) => ({ ...item, ownerId: 'starter' })),
        );
        setVideos(
          STARTER_VIDEOS.map((item) => ({ ...item, ownerId: 'starter' })),
        );
      } else {
        setUsingStarterData(false);
        const liveResources: ResourceItem[] = resSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ResourceItem, 'id'>),
        }));
        liveResources.sort((a, b) => Number(b.featured) - Number(a.featured));
        setResources(liveResources);

        const liveVideos: VideoItem[] = vidSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VideoItem, 'id'>),
        }));
        liveVideos.sort((a, b) => Number(b.featured) - Number(a.featured));
        setVideos(liveVideos);
      }
    } catch (error) {
      // Fallback cleanly to starter content while logging structured error
      setUsingStarterData(true);
      setResources(
        STARTER_RESOURCES.map((item) => ({ ...item, ownerId: 'starter' })),
      );
      setVideos(
        STARTER_VIDEOS.map((item) => ({ ...item, ownerId: 'starter' })),
      );
      handleFirestoreError(error, OperationType.LIST, 'resources/videos');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load viewer or admin requests when authenticated
  const loadRequests = useCallback(async () => {
    if (!authReady || !user || !user.emailVerified) {
      setRequests([]);
      return;
    }
    try {
      const q = isAdmin
        ? query(collection(db, 'requests'), limit(50))
        : query(
            collection(db, 'requests'),
            where('submitterId', '==', user.uid),
            limit(20),
          );
      const snap = await getDocs(q);
      setRequests(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LinkRequestItem, 'id'>),
        })),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'requests');
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    void loadPublicData().catch(() => {
      // Handled inside loadPublicData with fallback state
    });
  }, [loadPublicData]);

  useEffect(() => {
    void loadRequests().catch(() => {
      // Handled inside loadRequests
    });
  }, [loadRequests]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setRequests([]);
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const handleRefreshAll = async () => {
    await Promise.all([loadPublicData(), loadRequests()]);
  };

  const openStudio = (tab: StudioTab = 'links') => {
    setStudioTab(tab);
    setStudioOpen(true);
  };

  const jumpToSupport = () => {
    const el = document.getElementById('support');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const myRequests = user
    ? requests.filter((r) => r.submitterId === user.uid)
    : [];

  return (
    <div className="min-h-screen bg-[#060B16] text-white">
      <AnnouncementBar />
      <Header
        youtubeUrl={settings.youtubeUrl}
        onOpenStudio={() => openStudio('links')}
      />

      <main>
        <Hero
          resourceCount={resources.length}
          videoCount={videos.length}
          youtubeUrl={settings.youtubeUrl}
          onJumpToSupport={jumpToSupport}
        />

        <ResourcesSection resources={resources} loading={loading} />

        <VideosSection
          videos={videos}
          resources={resources}
          youtubeUrl={settings.youtubeUrl}
        />

        <AboutCreator settings={settings} />

        <SetupSpecsSection />

        <SupportSection
          settings={settings}
          user={user}
          myRequests={myRequests}
          isAdmin={isAdmin}
          onSignIn={handleSignIn}
          onRequestCreated={(req) => setRequests((prev) => [req, ...prev])}
          onOpenStudioSocials={() => openStudio('socials')}
        />
      </main>

      <Footer
        settings={settings}
        onOpenStudio={() => openStudio('links')}
      />

      <StudioModal
        open={studioOpen}
        initialTab={studioTab}
        user={user}
        isAdmin={isAdmin}
        resources={resources}
        videos={videos}
        requests={requests}
        settings={settings}
        usingStarterData={usingStarterData}
        onClose={() => setStudioOpen(false)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onRefresh={handleRefreshAll}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
