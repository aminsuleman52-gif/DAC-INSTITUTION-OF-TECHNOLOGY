'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
      <div className="p-3 bg-red-500/10 text-red-400 rounded-2xl border border-red-500/20">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold text-white">Something went wrong</h2>
      <p className="text-xs text-slate-400 max-w-md">
        An unexpected error occurred while loading this page. Please try again or return to campus home.
      </p>
      {error?.message && (
        <p className="text-xs text-red-400 font-mono bg-red-950/30 px-3 py-1.5 rounded-lg border border-red-900/40">
          {error.message}
        </p>
      )}
      <Button onClick={() => reset()} className="mt-2">
        <RefreshCw className="w-3.5 h-3.5 mr-2" />
        Retry Request
      </Button>
    </div>
  );
}
