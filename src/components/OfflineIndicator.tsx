import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-40 flex items-center gap-3 rounded-xl border border-amber-500/30 bg-[#181A20]/95 backdrop-blur-md px-4 py-3 text-sm text-amber-200 shadow-xl"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
      <span>Offline mode — Reconnect to stream the YouTube video.</span>
    </div>
  );
};
