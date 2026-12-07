import React, {useEffect, useState} from 'react';
import {Play} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export interface VideoEntry {
  id: string;
  url: string;
}

interface VideoOEmbedState {
  title?: string;
  author?: string;
  thumbnailUrl?: string;
  loaded: boolean;
}

interface VideoGalleryPageProps {
  videos: VideoEntry[];
  onSelectVideo: (videoId: string) => void;
  installAction?: React.ReactNode;
}

interface VideoCardThumbnailProps {
  videoId: string;
  title: string;
  indexLabel: string;
  fallbackThumbnailUrl?: string;
}

const VideoCardThumbnail: React.FC<VideoCardThumbnailProps> = ({
  videoId,
  title,
  indexLabel,
  fallbackThumbnailUrl,
}) => {
  const [srcStage, setSrcStage] = useState<'maxres' | 'hq' | 'fallback' | 'none'>('maxres');

  const imageSrc =
    srcStage === 'maxres'
      ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
      : srcStage === 'hq'
        ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
        : srcStage === 'fallback' && fallbackThumbnailUrl
          ? fallbackThumbnailUrl
          : null;

  const advanceFallback = () => {
    setSrcStage((prev) => {
      if (prev === 'maxres') return 'hq';
      if (prev === 'hq' && fallbackThumbnailUrl) return 'fallback';
      return 'none';
    });
  };

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-[#1D2029]">
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={(e) => {
            if (srcStage === 'maxres' && e.currentTarget.naturalWidth <= 120) {
              setSrcStage('hq');
            }
          }}
          onError={advanceFallback}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C1F2A] to-[#11131A]">
          <span className="font-mono-tabular text-xs tracking-wider text-[#A1A3AD]">
            youtu.be/{videoId}
          </span>
        </div>
      )}

      {/* Contrast scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
      />

      {/* Centered play affordance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#14151A]/85 text-white shadow-2xl backdrop-blur-md transition-[transform,background-color,border-color,color] duration-200 group-hover:scale-110 group-hover:border-[#EAB308] group-hover:bg-[#EAB308] group-hover:text-[#0F1014]">
          <Play className="h-5 w-5 translate-x-0.5 fill-current" />
        </span>
      </div>

      {/* Subtle unboxed index */}
      <span className="pointer-events-none absolute bottom-3 left-3.5 font-mono-tabular text-xs font-medium text-white/90">
        {indexLabel}
      </span>
    </div>
  );
};

export const VideoGalleryPage: React.FC<VideoGalleryPageProps> = ({
  videos,
  onSelectVideo,
  installAction,
}) => {
  const isOnline = useOnlineStatus();
  const [metadataById, setMetadataById] = useState<Record<string, VideoOEmbedState>>({});

  useEffect(() => {
    if (!isOnline) {
      return;
    }

    const controller = new AbortController();

    videos.forEach((video) => {
      fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(video.url)}&format=json`,
        {signal: controller.signal},
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data: {title?: string; author_name?: string; thumbnail_url?: string} | null) => {
          setMetadataById((prev) => ({
            ...prev,
            [video.id]: {
              title: data?.title,
              author: data?.author_name,
              thumbnailUrl: data?.thumbnail_url,
              loaded: true,
            },
          }));
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setMetadataById((prev) => ({
              ...prev,
              [video.id]: {
                loaded: true,
              },
            }));
          }
        });
    });

    return () => controller.abort();
  }, [videos, isOnline]);

  return (
    <div className="min-h-[100dvh] w-full bg-[#0F1014] text-[#F4F4F6]">
      {/* Single-row top bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0F1014]/90 backdrop-blur-md">
        <div className="mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <span className="font-display text-lg font-bold tracking-tight text-[#F4F4F6] whitespace-nowrap shrink-0">
            VideoPlay
          </span>
          <div className="flex items-center gap-3 shrink-0">{installAction}</div>
        </div>
      </header>

      {/* Main 3-card showcase */}
      <section
        aria-labelledby="gallery-heading"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="mb-8 max-w-2xl space-y-2">
          <h1
            id="gallery-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-tight text-[#F4F4F6] text-balance"
          >
            Channel Videos
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#A1A3AD]">
            Select any video to watch in fullscreen mode with subtitle language controls.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {videos.map((video, index) => {
            const meta = metadataById[video.id];
            const indexLabel = String(index + 1).padStart(2, '0');
            const isLoadingMeta = isOnline && !meta?.loaded;
            const resolvedTitle = meta?.title || `YouTube Video ${index + 1}`;
            const resolvedAuthor = meta?.author || 'YouTube';

            return (
              <button
                key={video.id}
                type="button"
                onClick={() => onSelectVideo(video.id)}
                aria-label={`Play ${resolvedTitle} in fullscreen`}
                className="group flex w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#16181F] text-left transition-colors duration-200 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAB308] cursor-pointer"
              >
                <VideoCardThumbnail
                  videoId={video.id}
                  title={resolvedTitle}
                  indexLabel={indexLabel}
                  fallbackThumbnailUrl={meta?.thumbnailUrl}
                />

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  {isLoadingMeta ? (
                    <div className="space-y-2.5" aria-hidden="true">
                      <div className="h-5 w-11/12 rounded bg-white/10" />
                      <div className="h-5 w-2/3 rounded bg-white/10" />
                    </div>
                  ) : (
                    <h2 className="font-display text-base sm:text-lg font-semibold leading-snug text-[#F4F4F6] line-clamp-2 group-hover:text-white">
                      {resolvedTitle}
                    </h2>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#A1A3AD]">
                    <span className="truncate max-w-[14rem]">{resolvedAuthor}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#E4E4E7] transition-colors duration-150 group-hover:text-[#EAB308] whitespace-nowrap">
                      Watch fullscreen
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
