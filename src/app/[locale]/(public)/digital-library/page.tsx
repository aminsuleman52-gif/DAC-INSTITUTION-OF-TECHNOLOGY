'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, Download, Search, FileText, X, CheckCircle2 } from 'lucide-react';

interface LibraryDocument {
  id: string;
  title: string;
  author: string;
  category: 'Research Paper' | 'Technical Guideline' | 'White Paper';
  year: string;
  abstract: string;
  keyFindings: string[];
}

const DOCUMENTS: LibraryDocument[] = [
  {
    id: 'doc-1',
    title: 'Generative AI Benchmarks in East African Vernaculars',
    author: 'DITRI AI Research Group',
    category: 'Research Paper',
    year: '2026',
    abstract:
      'Evaluation of multilingual large language models across Afaan Oromoo, Amharic, Arabic, and English academic STEM tasks in low-resource environments.',
    keyFindings: [
      'Tokenization efficiency gains of 28% with morphologically aware Ethiopic & Cushitic subword vocabularies.',
      'Bilingual tutoring prompts improve conceptual retention by 34% for early-stage university learners.',
      'Quantized edge inference models enable offline classroom assistants on standard lab hardware.',
    ],
  },
  {
    id: 'doc-2',
    title: 'SOC Playbook for African FinTech Critical Infrastructure',
    author: 'Cybersecurity Lab',
    category: 'Technical Guideline',
    year: '2026',
    abstract:
      'Operational incident response, phishing defense, MFA enforcement, and isolated cyber-range drill templates aligned to regional financial institutions and SMEs.',
    keyFindings: [
      'Standardized 15-minute triage runbook for credential stuffing and mobile-money API abuse.',
      'Immutable backup verification cadence and least-privilege IAM segmentation guidelines.',
      'Zero-trust classroom simulation rules using strictly synthetic datasets.',
    ],
  },
  {
    id: 'doc-3',
    title: 'Smallholder Crop Prediction via Drone Computer Vision',
    author: 'Smart Agriculture Center',
    category: 'White Paper',
    year: '2026',
    abstract:
      'Applied multispectral imaging and lightweight convolutional neural networks for early blight detection and yield estimation across Ethiopian highland farms.',
    keyFindings: [
      '91.4% early stress detection accuracy across pilot cooperative plots.',
      'SMS & offline mobile alerts localized in Afaan Oromoo and Amharic.',
      'Open benchmark dataset specification for student capstone projects.',
    ],
  },
];

export default function DigitalLibraryPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeDoc, setActiveDoc] = useState<LibraryDocument | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOCUMENTS.filter((doc) => {
      const catOk = selectedCategory === 'All' || doc.category === selectedCategory;
      const queryOk =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.author.toLowerCase().includes(q) ||
        doc.abstract.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [query, selectedCategory]);

  const handleDownloadBrief = (doc: LibraryDocument) => {
    const content = [
      `DITRI DIGITAL LIBRARY - OPEN PUBLICATION BRIEF`,
      `Title: ${doc.title}`,
      `Category: ${doc.category} (${doc.year})`,
      `Author: ${doc.author}`,
      ``,
      `ABSTRACT`,
      doc.abstract,
      ``,
      `KEY FINDINGS`,
      ...doc.keyFindings.map((f, i) => `${i + 1}. ${f}`),
      ``,
      `Published by DAC Institute of Technology, Research and Innovation (DITRI)`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.id}-${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadedId(doc.id);
    setTimeout(() => setDownloadedId(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00C2FF] uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" /> Open Access Repository
          </span>
          <h1 className="text-3xl font-bold text-white">Open Digital Library &amp; Publications</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Searchable repository of academic research, technical guidelines, and case studies.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter publications..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-[#00C2FF]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Research Paper', 'Technical Guideline', 'White Paper'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF]'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-[#00C2FF]/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="p-5 bg-slate-900 border border-slate-800 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs"
          >
            <div className="space-y-1 max-w-2xl">
              <span className="text-[10px] text-[#00C2FF] font-mono">
                {doc.category} • {doc.year}
              </span>
              <h3 className="text-sm font-bold text-white">{doc.title}</h3>
              <p className="text-slate-400">Author: {doc.author}</p>
              <p className="text-slate-300 text-[11px] leading-relaxed pt-1">{doc.abstract}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveDoc(doc)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> Read Summary
              </button>
              <button
                type="button"
                onClick={() => handleDownloadBrief(doc)}
                className="px-4 py-2 bg-[#00C2FF]/15 hover:bg-[#00C2FF] text-[#00C2FF] hover:text-[#0A2540] border border-[#00C2FF]/30 rounded-lg font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                {downloadedId === doc.id ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Downloaded
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" /> Download Brief
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {activeDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono text-[#00C2FF]">
                  {activeDoc.category} • {activeDoc.year}
                </span>
                <h2 className="text-lg font-bold text-white mt-1">{activeDoc.title}</h2>
                <p className="text-xs text-slate-400">Author: {activeDoc.author}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activeDoc.abstract}</p>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-bold text-white">Key Findings</div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeDoc.keyFindings.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16E0BD] mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDownloadBrief(activeDoc)}
                className="px-4 py-2 rounded-xl bg-[#00C2FF] text-[#0A2540] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download Brief
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
