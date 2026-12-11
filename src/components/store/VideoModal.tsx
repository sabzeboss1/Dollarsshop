"use client";

import { X, Video } from "lucide-react";

interface VideoModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string | null;
  videoUrl: string;
}

function toEmbedUrl(rawUrl: string): { kind: "iframe" | "video"; src: string } {
  const url = rawUrl.trim();
  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      kind: "iframe",
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&playsinline=1`,
    };
  }
  return { kind: "video", src: url };
}

export function VideoModal({ open, onClose, title, description, videoUrl }: VideoModalProps) {
  if (!open || !videoUrl) return null;

  const media = toEmbedUrl(videoUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-white border border-gray-200 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
        <div className="px-5 py-3.5 bg-[#141414] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Video className="w-4 h-4 text-[#d7aa52] shrink-0" />
            <h3 className="font-serif-title text-base font-bold truncate">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la vidéo"
            className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-black aspect-video w-full">
          {media.kind === "iframe" ? (
            <iframe
              src={media.src}
              title={title}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <video
              src={media.src}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {description && (
          <p className="px-5 py-3 text-xs text-gray-600 bg-[#faf8f5] border-t border-gray-200">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
