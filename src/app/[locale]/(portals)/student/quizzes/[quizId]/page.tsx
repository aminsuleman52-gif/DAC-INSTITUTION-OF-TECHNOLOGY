import React from 'react';
import { QuizEngine } from '@/components/lms/QuizEngine';

export default function StudentQuizRunnerPage({ params }: { params: { quizId: string } }) {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <span className="text-xs font-mono text-[#00C2FF]">Assessment #{params.quizId}</span>
        <h1 className="text-2xl font-bold text-white">Module Assessment Engine</h1>
      </div>
      <QuizEngine />
    </div>
  );
}