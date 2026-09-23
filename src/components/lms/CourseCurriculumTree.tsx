import React from 'react';
import { CurriculumModule } from '@/types/schools.types';
import { CheckCircle2, Circle } from 'lucide-react';

interface Props {
  modules: CurriculumModule[];
  completedLessonIds?: string[];
  activeLessonId?: string;
  onSelectLesson?: (lessonId: string) => void;
}

export const CourseCurriculumTree: React.FC<Props> = ({ modules, completedLessonIds = [] }) => {
  return (
    <div className="space-y-4">
      {modules.map((mod) => (
        <div key={mod.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-white">Module {mod.moduleNumber}: {mod.title}</span>
            <span className="text-slate-400">{mod.durationWeeks} Weeks</span>
          </div>
          <div className="space-y-1.5 pl-2 border-l border-slate-800">
            {mod.topics.map((topic, i) => {
              const isDone = completedLessonIds.includes(`${mod.id}-${i}`);
              return (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-300 hover:text-white cursor-pointer py-1">
                  {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-[#16E0BD]" /> : <Circle className="w-3.5 h-3.5 text-slate-600" />}
                  <span>{topic}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};