import React from 'react';
import { Card } from '@/components/ui/Card';

export default function PitchDetailPage({ params }: { params: { docId: string } }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-white">Startup Proposal: {params.docId}</h1>
      <Card className="p-6 space-y-4">
        <p className="text-slate-300 text-sm">
          Detailed pitch materials and incubation tracking for proposal ID: {params.docId}.
        </p>
      </Card>
    </div>
  );
}
