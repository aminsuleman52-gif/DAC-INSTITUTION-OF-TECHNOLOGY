'use client';

import React, { useState } from 'react';
import { VideoPlayer } from '@/components/lms/VideoPlayer';
import { CourseCurriculumTree } from '@/components/lms/CourseCurriculumTree';
import { InLessonAITutor } from '@/components/ai/InLessonAITutor';
import { QuizEngine } from '@/components/lms/QuizEngine';
import { Sparkles, Video, Play, FileText, CheckCircle2 } from 'lucide-react';

export default function ClassroomPage() {
  const [activeLesson, setActiveLesson] = useState({
    title: 'Lesson 1: Multi-Head Attention Formulations & Latent Projections',
    videoUrl: '', // Can be filled with '/videos/sample.mp4' or YouTube embed
    thumbnailUrl: '/branding/dac-logo.png',
    duration: '52:10',
  });

  const sampleModules = [
    {
      id: 'mod-1',
      moduleNumber: 1,
      title: 'Attention Mechanisms & Transformer Layers',
      durationWeeks: 2,
      labProjectsCount: 2,
      topics: ['Self-Attention Mathematics', 'Multi-Head Projection', 'Feedforward Layers'],
    },
    {
      id: 'mod-2',
      moduleNumber: 2,
      title: 'Prompt Optimization & Context Anchoring',
      durationWeeks: 2,
      labProjectsCount: 1,
      topics: ['Few-Shot Formatting', 'Chain-of-Thought Patterns'],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#00C2FF] font-semibold tracking-wider uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5" /> DITRI Digital Classroom Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Generative AI & LLM Systems Professional
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-full flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled & Verified
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Video Player with thumbnail support */}
          <VideoPlayer
            title={activeLesson.title}
            videoUrl={activeLesson.videoUrl}
            thumbnailUrl={activeLesson.thumbnailUrl}
            duration={activeLesson.duration}
          />

          {/* Quick Demo Video Selector */}
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Video className="w-4 h-4 text-[#00C2FF]" /> Select Lecture Video / Stream
              </span>
              <span className="text-[11px] text-slate-400">Add videos in <code className="text-[#00C2FF]">public/videos/</code></span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() =>
                  setActiveLesson({
                    title: 'Lesson 1: Multi-Head Attention Formulations',
                    videoUrl: '',
                    thumbnailUrl: '/branding/dac-logo.png',
                    duration: '52:10',
                  })
                }
                className={`p-3 rounded-xl text-left border text-xs transition ${
                  activeLesson.videoUrl === ''
                    ? 'bg-[#00C2FF]/10 border-[#00C2FF] text-white'
                    : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="font-semibold">Interactive Canvas Mode</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Poster preview with DAC Institute Branding</div>
              </button>

              <button
                onClick={() =>
                  setActiveLesson({
                    title: 'Lesson 2: Neural Networks & Deep Learning Essentials',
                    videoUrl: 'https://www.youtube.com/watch?v=aircAruvnKk', // 3Blue1Brown Deep Learning classic
                    thumbnailUrl: '/branding/dac-logo.png',
                    duration: '19:13',
                  })
                }
                className={`p-3 rounded-xl text-left border text-xs transition ${
                  activeLesson.videoUrl.includes('youtube')
                    ? 'bg-[#00C2FF]/10 border-[#00C2FF] text-white'
                    : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="font-semibold">YouTube Stream Live Demo</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Auto-embeds responsive YouTube player</div>
              </button>
            </div>
          </div>

          <QuizEngine />
        </div>

        <div className="space-y-6">
          <InLessonAITutor />
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Curriculum Outline</h3>
            <CourseCurriculumTree modules={sampleModules} />
          </div>
        </div>
      </div>
    </div>
  );
}