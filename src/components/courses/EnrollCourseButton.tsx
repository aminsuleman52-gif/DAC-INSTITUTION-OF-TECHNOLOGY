'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

interface EnrollCourseButtonProps {
  programId: string;
  label?: string;
}

export const EnrollCourseButton: React.FC<EnrollCourseButtonProps> = ({
  programId,
  label,
}) => {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { locale, t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const handleEnroll = async () => {
    if (!isLoggedIn) {
      router.push(
        `/${locale}/login?next=${encodeURIComponent(`/${locale}/cart`)}&reason=auth_required`
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ programId }),
      });
      if (res.status === 401) {
        router.push(
          `/${locale}/login?next=${encodeURIComponent(`/${locale}/cart`)}&reason=auth_required`
        );
        return;
      }
      router.push(`/${locale}/cart`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleEnroll}
      className="w-full py-2.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition hover:brightness-105 cursor-pointer disabled:opacity-60"
    >
      <ShoppingBag className="w-3.5 h-3.5" />
      <span>{loading ? t('common.loading', 'Loading...') : label || t('courses.enrollNow', 'Add to Cart & Enroll')}</span>
      <ArrowRight className="w-3.5 h-3.5" />
    </button>
  );
};
