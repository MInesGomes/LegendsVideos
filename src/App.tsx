import {useCallback, useEffect, useState} from 'react';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {VideoGalleryPage, type VideoEntry} from './components/VideoGalleryPage';
import {YouTubeSubtitlePlayer, type VideoMeta} from './components/YouTubeSubtitlePlayer';

const CHANNEL_VIDEOS: VideoEntry[] = [
  {id: 'xmwoQqjj014', url: 'https://youtu.be/xmwoQqjj014'},
  {id: 'ovvQFcvtuzs', url: 'https://youtu.be/ovvQFcvtuzs'},
  {id: '9A4xZfTdgIc', url: 'https://youtu.be/9A4xZfTdgIc'},
];

function getInitialWatchVideoId(): string | null {
  try {
    const watchParam = new URLSearchParams(window.location.search).get('watch');
    if (watchParam && CHANNEL_VIDEOS.some((v) => v.id === watchParam)) {
      return watchParam;
    }
  } catch {
    // Ignore URL parsing errors
  }
  return null;
}

export default function App() {
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(getInitialWatchVideoId);
  const [autoPlayOnOpen, setAutoPlayOnOpen] = useState<boolean>(false);
  const [videoMeta, setVideoMeta] = useState<VideoMeta>({
    title: '',
    author: '',
  });

  const handleVideoMeta = useCallback((meta: VideoMeta) => {
    setVideoMeta(meta);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setAutoPlayOnOpen(false);
      setSelectedVideoId(getInitialWatchVideoId());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectVideo = useCallback((videoId: string) => {
    setAutoPlayOnOpen(true);
    setSelectedVideoId(videoId);
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('watch', videoId);
      window.history.pushState({watch: videoId}, '', nextUrl.toString());
    } catch {
      // Ignore history API errors
    }
  }, []);

  const handleBackToGallery = useCallback(() => {
    setAutoPlayOnOpen(false);
    setSelectedVideoId(null);
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('watch');
      window.history.pushState({}, '', nextUrl.toString());
    } catch {
      // Ignore history API errors
    }
  }, []);

  if (selectedVideoId) {
    return (
      <main className="h-[100dvh] w-full overflow-hidden bg-black text-[#F4F4F6]">
        <YouTubeSubtitlePlayer
          videoId={selectedVideoId}
          autoPlay={autoPlayOnOpen}
          onBack={handleBackToGallery}
          videoMeta={videoMeta}
          onVideoMeta={handleVideoMeta}
          installAction={<PWAInstallButton />}
        />
        <OfflineIndicator />
      </main>
    );
  }

  return (
    <main className="min-h-[100dvh] w-full bg-[#0F1014] text-[#F4F4F6]">
      <VideoGalleryPage
        videos={CHANNEL_VIDEOS}
        onSelectVideo={handleSelectVideo}
        installAction={<PWAInstallButton />}
      />
      <OfflineIndicator />
    </main>
  );
}
