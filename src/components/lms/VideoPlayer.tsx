'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  ShieldAlert, 
  Film, 
  Sparkles,
  Info
} from 'lucide-react';
import { useBandwidthDetect } from '@/hooks/useBandwidthDetect';

export interface VideoPlayerProps {
  title: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  poster?: string;
  duration?: string;
  onEnded?: () => void;
  className?: string;
}

/**
 * Extracts YouTube embed URL from standard watch or share links
 */
function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`;
  }
  return null;
}

/**
 * Extracts Vimeo embed URL
 */
function getVimeoEmbedUrl(url: string): string | null {
  if (!url) return null;
  const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)/);
  if (vimeoMatch && vimeoMatch[3]) {
    return `https://player.vimeo.com/video/${vimeoMatch[3]}?autoplay=1`;
  }
  return null;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  title,
  videoUrl,
  thumbnailUrl,
  poster,
  duration = '45:00',
  onEnded,
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { isLowBandwidth } = useBandwidthDetect();

  const effectiveThumbnail = thumbnailUrl || poster || '/branding/dac-logo.png';
  const youtubeEmbed = videoUrl ? getYouTubeEmbedUrl(videoUrl) : null;
  const vimeoEmbed = videoUrl ? getVimeoEmbedUrl(videoUrl) : null;
  const isEmbed = !!(youtubeEmbed || vimeoEmbed);
  const hasVideoSource = !!videoUrl;

  const togglePlay = () => {
    if (isEmbed) {
      setIsPlaying(true);
      return;
    }
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch((err) => console.error(err));
      } else {
        document.exitFullscreen().catch((err) => console.error(err));
      }
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`relative aspect-video bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col justify-end group ${className}`}
    >
      {/* Low-Bandwidth Optimization Indicator */}
      {isLowBandwidth && (
        <div className="absolute top-4 left-4 z-30 px-3 py-1 bg-amber-500/90 text-black text-[11px] font-bold rounded-lg flex items-center gap-1.5 shadow-lg backdrop-blur-sm">
          <ShieldAlert className="w-3.5 h-3.5" /> Low-Bandwidth Adaptive Stream
        </div>
      )}

      {/* Info helper tooltip toggle */}
      <button 
        onClick={() => setShowInfo(!showInfo)}
        title="Video & Thumbnail Location Info"
        className="absolute top-4 right-4 z-30 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-slate-300 hover:text-white border border-white/10 backdrop-blur-sm transition text-xs flex items-center gap-1"
      >
        <Info className="w-3.5 h-3.5 text-[#00C2FF]" />
        <span className="hidden sm:inline text-[10px] font-medium">Video/Thumb Info</span>
      </button>

      {/* Info Popup Drawer */}
      {showInfo && (
        <div className="absolute inset-x-4 top-14 z-40 p-4 rounded-xl bg-slate-950/95 border border-[#00C2FF]/30 text-white text-xs shadow-2xl backdrop-blur-md animate-fadeIn">
          <div className="flex justify-between items-center pb-2 border-b border-white/10">
            <span className="font-bold text-[#00C2FF] flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" /> Media Storage Locations
            </span>
            <button 
              onClick={() => setShowInfo(false)}
              className="text-slate-400 hover:text-white font-bold"
            >
              ✕
            </button>
          </div>
          <div className="mt-2 space-y-1.5 text-slate-300">
            <p><strong className="text-white">Video files:</strong> Put in <code className="text-[#00C2FF] bg-black/40 px-1 py-0.5 rounded">public/videos/name.mp4</code> or use any YouTube / Vimeo URL.</p>
            <p><strong className="text-white">Thumbnails:</strong> Put in <code className="text-emerald-400 bg-black/40 px-1 py-0.5 rounded">public/thumbnails/name.jpg</code> or use any web image URL.</p>
            <p className="text-[11px] text-slate-400">Current Video: <span className="text-amber-300">{videoUrl || 'None (Demonstration Mode)'}</span></p>
          </div>
        </div>
      )}

      {/* Embed Iframe (YouTube / Vimeo) */}
      {isEmbed && isPlaying ? (
        <div className="absolute inset-0 z-10 w-full h-full">
          <iframe
            src={youtubeEmbed || vimeoEmbed || ''}
            title={title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : hasVideoSource && !isEmbed ? (
        /* Real HTML5 Video element */
        <video
          ref={videoRef}
          src={videoUrl}
          poster={effectiveThumbnail}
          onEnded={() => {
            setIsPlaying(false);
            if (onEnded) onEnded();
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          controls={false}
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : null}

      {/* Visual Poster & Play Overlay (when not playing or when no video stream is active) */}
      {(!isPlaying || !hasVideoSource) && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-t from-black/90 via-slate-950/70 to-slate-900/60 transition-all duration-300">
          {/* Background Poster Image if provided */}
          {effectiveThumbnail && (
            <div className="absolute inset-0 -z-10 opacity-30 overflow-hidden">
              <img
                src={effectiveThumbnail}
                alt={title}
                className="w-full h-full object-cover blur-[2px] scale-105"
                onError={(e) => {
                  // If thumbnail fails to load, gracefully hide the broken image
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Central Pulsing Play Button */}
          <button
            onClick={togglePlay}
            aria-label="Play Video"
            className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#00C2FF] to-[#16E0BD] text-[#0A2540] flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_0_30px_rgba(0,194,255,0.6)] cursor-pointer"
          >
            <Play className="w-9 h-9 ml-1 fill-current" />
          </button>

          <p className="mt-4 text-xs font-semibold text-white/90 max-w-md text-center px-4">
            {hasVideoSource ? 'Click to start video session' : 'Interactive Lab Lesson Canvas Preview'}
          </p>
          <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-400">
            <span className="px-2 py-0.5 rounded bg-white/10 text-slate-300 font-mono">{duration}</span>
            <span>•</span>
            <span className="text-[#00C2FF] font-medium">DAC Ultra-HD Adaptive Stream</span>
          </div>
        </div>
      )}

      {/* Video Controls Bar */}
      <div className="relative z-20 p-4 bg-gradient-to-t from-black via-black/70 to-transparent flex items-center justify-between text-xs text-white">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white transition cursor-pointer"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <span className="font-semibold text-slate-200 line-clamp-1 max-w-[240px] sm:max-w-md">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-3 text-slate-300">
          <button
            onClick={toggleMute}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <span className="font-mono text-[11px] text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
            {isLowBandwidth ? '480p Adaptive' : '1080p 60fps'}
          </span>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title="Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};