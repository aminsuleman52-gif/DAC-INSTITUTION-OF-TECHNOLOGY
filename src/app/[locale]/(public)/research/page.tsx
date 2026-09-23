'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FlaskConical,
  ShieldCheck,
  Cpu,
  Layers,
  Globe2,
  ArrowRight,
  X,
  Sparkles,
  FileCode,
  Award,
  Users,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { RESEARCH_CENTERS } from '@/lib/constants';
import { ResearchCenterData } from '@/types/research.types';
import { useTranslation } from '@/lib/i18n';

interface ResearchDomain {
  name: string;
  focus: string;
  tag: string;
}

const RESEARCH_CATEGORIES_MAP: Record<string, ResearchDomain[]> = {
  'res-ai': [
    { name: 'Ethiopic Multilingual NLP & Speech', focus: 'Fine-tuning foundational LLMs for Amharic, Afaan Oromoo, and Tigrinya dialects.', tag: 'Ethio-NLP' },
    { name: 'Healthcare Predictive Triage Models', focus: 'AI-assisted medical image diagnostics for regional referral hospitals.', tag: 'Med-AI' },
    { name: 'Precision Agriculture Yield Predictors', focus: 'Forecasting crop harvests using historical weather and satellite telemetry.', tag: 'Agri-AI' },
    { name: 'Low-Resource Neural Quantization', focus: 'Compressing large models for offline mobile inference on low-cost devices.', tag: 'Edge-AI' },
    { name: 'Satellite Computer Vision & Land Cover', focus: 'Detecting deforestation, urban sprawl, and watershed variations.', tag: 'Spatial-AI' },
    { name: 'Algorithmic Safety & Regional Ethics', focus: 'Bias auditing, local content moderation, and AI governance frameworks.', tag: 'Safety' },
  ],
  'res-cyber': [
    { name: 'Banking Trojan Telemetry & Triage', focus: 'Tracking malware strains targeting financial gateways in Sub-Saharan Africa.', tag: 'Fin-Sec' },
    { name: 'Critical Energy & SCADA Grid Defense', focus: 'Defending power transmission and hydro-electric plant telemetry from sabotage.', tag: 'SCADA Def' },
    { name: 'Automated Malware Vector Forensics', focus: 'Decompilation sandboxes analyzing obfuscated ransomware payloads.', tag: 'Forensics' },
    { name: 'Zero-Trust Cloud Identity Enclaves', focus: 'Multi-cloud tenant separation and identity-threat detection algorithms.', tag: 'Zero-Trust' },
    { name: 'Offensive Exploitation & Red Teaming', focus: 'Simulating nation-state adversaries across enterprise infrastructure.', tag: 'Red Team' },
    { name: 'Post-Quantum Cryptographic Protocols', focus: 'Upgrading institutional cryptographic keys against quantum factorization.', tag: 'Post-Quantum' },
  ],
  'res-robotics': [
    { name: 'Autonomous Agro-Spraying Drones', focus: 'Low-cost GPS and camera-equipped quadcopters identifying field pests and spraying.', tag: 'Agro-Drone' },
    { name: 'Rugged Quadruped Ground Vehicles', focus: 'Terrain-adaptive robotics inspecting hazardous pipeline and mining corridors.', tag: 'UGV Robotics' },
    { name: 'Edge Embedded Computer Vision', focus: 'Hardware-accelerated real-time obstacle avoidance with NVIDIA Jetson.', tag: 'Edge Vision' },
    { name: 'Industrial Sortation & Robotic Arms', focus: 'High-speed delta and articulate robotic arms for coffee processing warehouses.', tag: 'Industrial' },
    { name: 'LiDAR SLAM Dense Foliage Mapping', focus: 'Simultaneous localization and mapping in unstructured tropical environments.', tag: 'SLAM Nav' },
    { name: 'Swarm Mesh Robotics Communications', focus: 'Decentralized peer-to-peer telemetry between autonomous drone fleets.', tag: 'Swarm Net' },
  ],
  'res-agri': [
    { name: 'Wireless LoRaWAN Soil Moisture Grids', focus: 'Solar-powered mesh soil probes reporting moisture and NPK levels via SMS.', tag: 'IoT Sensors' },
    { name: 'Satellite Drone NDVI Health Scans', focus: 'Multispectral aerial imaging detecting crop nitrogen deficiencies early.', tag: 'Remote Scan' },
    { name: 'AI Fungal Leaf Blight Diagnostics', focus: 'Computer vision model deployed to smallholder smartphones for instant leaf diagnosis.', tag: 'Pest AI' },
    { name: 'Cooperative SMS & Telegram Advisory', focus: 'Localized agricultural intelligence sent directly to farming cooperatives.', tag: 'Advisory' },
    { name: 'Solar Automated Drip Valves', focus: 'IoT-actuated water metering minimizing reservoir consumption in dry seasons.', tag: 'Hydro-IoT' },
    { name: 'Predictive Drought & Monsoon Modeling', focus: 'Microclimate forecasting trained on regional historical hydrological data.', tag: 'Climate AI' },
  ],
  'res-gov': [
    { name: 'Decentralized Academic Credentials', focus: 'Public cryptographic registry eliminating counterfeit degree certificates.', tag: 'Verify ID' },
    { name: 'Zero-Knowledge National Digital ID', focus: 'Privacy-preserving citizen identity verification for public social services.', tag: 'Citizen ID' },
    { name: 'Paperless Municipal E-Permits', focus: 'Transparent automated construction and business licensing processing.', tag: 'E-Gov' },
    { name: 'Public Procurement Anti-Fraud AI', focus: 'Audit models flagging anomalous bidding collusion and tender irregularities.', tag: 'Anti-Fraud' },
    { name: 'Secure Inter-Agency Data Gateway', focus: 'Encrypted message-bus connecting revenue, customs, and immigration bureaus.', tag: 'Data Bus' },
    { name: 'Municipal Smart Traffic Sensors', focus: 'Edge camera nodes analyzing bottleneck intersections to optimize signal timers.', tag: 'Smart City' },
  ],
};

export default function ResearchPage() {
  const { locale } = useTranslation();
  const [selectedCenter, setSelectedCenter] = useState<ResearchCenterData | null>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCenter(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] text-xs font-semibold border border-[#16E0BD]/20">
          <Sparkles className="w-3.5 h-3.5 text-[#16E0BD]" />
          Applied Science & National Technological Impact
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Applied Research Centers</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Advancing national technology solutions through multidisciplinary research across artificial intelligence, cybersecurity, precision agriculture, robotics, and e-government.
          Click any research laboratory to view specialized categories, research focus domains, and active projects.
        </p>
      </div>

      {/* 5 Research Centers Grid with Deep Shadows and Hover Effects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {RESEARCH_CENTERS.map((rc, idx) => (
          <div
            key={rc.id}
            onClick={() => setSelectedCenter(rc)}
            className="p-7 bg-[#091B2E] border border-slate-800 rounded-3xl space-y-5 flex flex-col justify-between shadow-2xl shadow-slate-950/80 hover:shadow-[#16E0BD]/25 hover:border-[#16E0BD] hover:-translate-y-1.5 active:scale-[0.99] transition-all duration-300 cursor-pointer group"
          >
            <div className="space-y-3.5">
              <div>
                <span className="text-[11px] font-mono font-bold text-[#16E0BD] uppercase tracking-wider block">
                  DIRECTOR: {rc.leadDirector.toUpperCase()}
                </span>
                <h2 className="text-xl font-bold text-white group-hover:text-[#16E0BD] transition mt-1.5">
                  {rc.name}
                </h2>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                {rc.tagline}
              </p>

              {/* Focus Area Badges */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {rc.focusAreas.map((area, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-slate-800/90 group-hover:bg-slate-800 text-slate-200 rounded-lg text-[11px] border border-slate-700/60 group-hover:border-[#16E0BD]/30 transition font-medium"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">
                {rc.activeProjects.length} Active Research Track(s)
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedCenter(rc);
                }}
                className="font-bold text-[#16E0BD] group-hover:text-[#00C2FF] group-hover:translate-x-1 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                View Syllabus & Lab <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* SECOND PAGE: Interactive Research Center Details Modal (Matching Academic School Format) */}
      {selectedCenter && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedCenter(null)}
        >
          <div
            className="bg-[#07192C] border border-slate-700/80 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-6 shadow-2xl animate-in zoom-in-95 duration-200 my-8 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#16E0BD]/15 text-[#16E0BD] flex items-center justify-center shadow-lg shadow-[#16E0BD]/20 shrink-0 border border-[#16E0BD]/30">
                  <FlaskConical className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#16E0BD] uppercase tracking-wider block">
                    SPECIALIZED RESEARCH DIVISION
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight mt-0.5">
                    {selectedCenter.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Faculty Director: <strong className="text-white font-semibold">{selectedCenter.leadDirector}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCenter(null)}
                className="p-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: Core Research Categories & Specializations */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#061424] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#16E0BD]/15 text-[#16E0BD] flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      Core Research Categories & Specializations
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Advanced research initiatives and prototype pipelines active in this laboratory
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#16E0BD]/15 text-[#16E0BD] text-[10px] font-bold border border-[#16E0BD]/30">
                  6 Research Tracks
                </span>
              </div>

              {/* Numbered Categories Grid (1 - 6) with Tile 1 Active Border */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(RESEARCH_CATEGORIES_MAP[selectedCenter.id] ||
                  selectedCenter.focusAreas.map((area, idx) => ({
                    name: area,
                    focus: `Applied experimental research and engineering prototype development in ${area}.`,
                    tag: `TRACK 0${idx + 1}`,
                  }))
                ).map((cat, idx) => {
                  const isActive = idx === 0;
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl transition flex flex-col justify-between space-y-2 group/cat ${
                        isActive
                          ? 'bg-slate-900 border border-[#16E0BD] shadow-lg shadow-[#16E0BD]/15'
                          : 'bg-slate-800/60 border border-slate-700/60 hover:border-[#16E0BD]/60 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-md font-black text-xs flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-[#16E0BD] text-[#0A2540]'
                                : 'bg-slate-700 text-slate-300'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-bold text-white text-xs group-hover/cat:text-[#16E0BD] transition">
                            {cat.name}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700 font-semibold">
                          {cat.tag.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug pl-8">
                        {cat.focus}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Strategic Objective & Mission */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                RESEARCH MISSION & LABORATORY OVERVIEW
              </span>
              <div className="p-5 rounded-2xl bg-[#061424] border border-slate-800">
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedCenter.strategicObjective}
                </p>
              </div>
            </div>

            {/* Section 3: Active Research Projects & Prototypes */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                <FileCode className="w-4 h-4 text-[#16E0BD]" />
                <span>ACTIVE RESEARCH INITIATIVES & FELLOWSHIPS</span>
              </div>

              <div className="space-y-3">
                {selectedCenter.activeProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-5 rounded-2xl bg-[#061424] border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-700 transition shadow-lg"
                  >
                    <div className="space-y-1.5 max-w-md">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="font-bold text-white text-sm">{proj.title}</h5>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#16E0BD]/15 text-[#16E0BD] text-[10px] font-mono font-bold border border-[#16E0BD]/30">
                          {proj.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono border border-slate-700">
                          {proj.leadResearcher}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{proj.summary}</p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <Link
                        href={`/${locale}/admissions?research=${selectedCenter.id}`}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#16E0BD] to-[#00C2FF] text-[#0A2540] font-black text-xs hover:scale-105 active:scale-95 transition shadow-lg shadow-[#16E0BD]/20 flex items-center gap-1.5"
                      >
                        Join Fellowship <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}