'use client';

import React, { useState } from 'react';
import { PlayCircle, Clock, Video, Youtube, ExternalLink, Bookmark, Sparkles, X } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { VideoPlayer } from '@/components/lms/VideoPlayer';

interface PlaylistItem {
  id: string;
  title: string;
  duration: string;
  channel: string;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  savedDate: string;
}

export default function MyPlaylistPage() {
  const { user } = useAuth();
  const [selectedVideo, setSelectedVideo] = useState<PlaylistItem | null>(null);

  const playlistVideos: PlaylistItem[] = [
    {
      id: 'pl-1',
      title: 'Deep Dive: Attention Mechanism & Multi-Head Self-Attention in Transformer Models',
      duration: '45:00',
      channel: 'DAC AI Research Lab Masterclass',
      category: 'Artificial Intelligence',
      videoUrl: 'https://www.youtube.com/watch?v=aircAruvnKk',
      thumbnailUrl: '/branding/dac-logo.png',
      savedDate: 'Yesterday',
    },
    {
      id: 'pl-2',
      title: 'Live Threat Hunting & Memory Dump Analysis in Linux Enterprise Environments',
      duration: '58:20',
      channel: 'DAC Cybersecurity SOC Lab',
      category: 'Cybersecurity',
      videoUrl: '', // Canvas demonstration
      thumbnailUrl: '/branding/dac-logo.png',
      savedDate: '3 days ago',
    },
    {
      id: 'pl-3',
      title: 'Student Startup Pitch: AI-Driven Crop Disease Telemetry Demo',
      duration: '15:45',
      channel: 'DAC Innovation Hub (Demo Series)',
      category: 'Innovation',
      videoUrl: '',
      thumbnailUrl: '/branding/dac-logo.png',
      savedDate: '1 week ago',
    },
    {
      id: 'pl-4',
      title: 'PostgreSQL Advanced Query Optimization & Window Functions Workshop',
      duration: '1:12:00',
      channel: 'DAC Data Science School',
      category: 'Data Engineering',
      videoUrl: '',
      thumbnailUrl: '/branding/dac-logo.png',
      savedDate: '2 weeks ago',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <PlayCircle className="w-8 h-8 text-[#00C2FF]" />
            <span>My Video Playlist</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Saved video lectures, guest masterclasses, and technical demonstrations for <span className="text-[#00C2FF] font-semibold">{user?.name || 'Murad Sufiyan'}</span>.
          </p>
        </div>
        <div className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl">
          Videos stored in: <code className="text-[#00C2FF]">public/videos/</code>
        </div>
      </div>

      {/* Active Video Player Modal / Player Banner */}
      {selectedVideo && (
        <div className="p-6 bg-slate-950/90 border border-[#00C2FF]/30 rounded-3xl space-y-4 shadow-2xl relative animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#00C2FF] flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" /> Now Playing from Playlist
            </span>
            <button
              onClick={() => setSelectedVideo(null)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              title="Close Player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <VideoPlayer
            title={selectedVideo.title}
            videoUrl={selectedVideo.videoUrl}
            thumbnailUrl={selectedVideo.thumbnailUrl}
            duration={selectedVideo.duration}
          />
        </div>
      )}

      {/* Playlist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {playlistVideos.map((video) => (
          <div
            key={video.id}
            className="p-5 rounded-3xl bg-slate-900 border border-slate-800 hover:border-[#00C2FF]/60 flex flex-col justify-between space-y-4 transition-all shadow-lg group hover:shadow-[#00C2FF]/5"
          >
            {/* Thumbnail Preview Banner */}
            <div 
              onClick={() => setSelectedVideo(video)}
              className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 cursor-pointer flex items-center justify-center group-hover:scale-[1.01] transition"
            >
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              <div className="w-12 h-12 rounded-full bg-[#00C2FF] text-[#0A2540] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                <PlayCircle className="w-6 h-6" />
              </div>
              <span className="absolute bottom-3 right-3 text-[10px] font-mono font-bold bg-black/80 px-2 py-0.5 rounded text-white border border-white/10">
                {video.duration}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] font-semibold text-[11px]">
                  {video.category}
                </span>
                <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                  <Clock className="w-3 h-3" /> {video.duration}
                </span>
              </div>
              <h3 
                onClick={() => setSelectedVideo(video)}
                className="text-base font-bold text-white leading-snug cursor-pointer hover:text-[#00C2FF] transition"
              >
                {video.title}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-[#16E0BD]" /> {video.channel}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">Saved: {video.savedDate}</span>
              <button
                onClick={() => setSelectedVideo(video)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer hover:scale-105 shadow-md shadow-[#00C2FF]/10"
              >
                <PlayCircle className="w-3.5 h-3.5" /> Watch on Campus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

