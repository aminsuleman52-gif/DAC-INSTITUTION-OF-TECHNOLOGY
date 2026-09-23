'use client';

import { useState } from 'react';

export function useLMSProgress(courseId: string, initialProgress = 0) {
  const [progress, setProgress] = useState<number>(initialProgress);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  const markLessonComplete = (lessonId: string, totalLessons: number) => {
    if (!completedLessons.includes(lessonId)) {
      const updated = [...completedLessons, lessonId];
      setCompletedLessons(updated);
      const newPercent = Math.min(100, Math.round((updated.length / totalLessons) * 100));
      setProgress(newPercent);
    }
  };

  return { progress, completedLessons, markLessonComplete };
}