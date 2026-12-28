"use client";

import MuxPlayer from "@mux/mux-player-react";
import { useState } from "react";

interface VideoProps {
  title: string;
  playbackId?: string | null;
  source?: string | null;
  onEnded?: () => void;
}

export function LessonVideo({ title, playbackId, source, onEnded }: VideoProps) {
  const [muxFailed, setMuxFailed] = useState(false);
  const [fileFailed, setFileFailed] = useState(false);
  if (playbackId && !muxFailed) {
    return <MuxPlayer title={title} playbackId={playbackId} onEnded={onEnded}
      onError={() => setMuxFailed(true)} className="h-full w-full"/>;
  }
  if (source?.trim() && !fileFailed) {
    return <video controls playsInline preload="metadata" aria-label={title} className="h-full w-full bg-black"
      src={source.trim()} onEnded={onEnded} onError={() => setFileFailed(true)} />;
  }
  return <p role="status" className="grid h-full place-items-center bg-muted p-6 text-center">
    Video unavailable. You can still read the lesson below.
  </p>;
}
