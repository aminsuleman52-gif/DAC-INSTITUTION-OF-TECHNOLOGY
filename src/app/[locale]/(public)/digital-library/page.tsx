import React from 'react';
import { BookOpen, Download, Search } from 'lucide-react';

export default function DigitalLibraryPage() {
  const documents = [
    { id: '1', title: 'Generative AI Benchmarks in East African Vernaculars', author: 'DITRI AI Research Group', category: 'Research Paper', year: '2026' },
    { id: '2', title: 'SOC Playbook for African FinTech Critical Infrastructure', author: 'Cybersecurity Lab', category: 'Technical Guideline', year: '2026' },
    { id: '3', title: 'Smallholder Crop Prediction via Drone Computer Vision', author: 'Smart Agriculture Center', category: 'White Paper', year: '2026' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold text-white">Open Digital Library & Publications</h1>
        <p className="text-xs sm:text-sm text-slate-400">Searchable repository of academic research, technical guidelines, and case studies.</p>
      </div>

      <div className="space-y-4">
        {documents.map((doc) => (
          <div key={doc.id} className="p-5 bg-slate-900 border border-slate-800 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] text-[#00C2FF] font-mono">{doc.category} • {doc.year}</span>
              <h3 className="text-sm font-bold text-white">{doc.title}</h3>
              <p className="text-slate-400">Author: {doc.author}</p>
            </div>
            <button className="px-4 py-2 bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-white rounded-lg font-semibold flex items-center gap-1.5 transition">
              <Download className="w-3.5 h-3.5" /> Access PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
