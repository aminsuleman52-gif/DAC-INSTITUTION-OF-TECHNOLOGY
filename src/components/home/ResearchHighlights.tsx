'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FlaskConical,
  ArrowRight,
  Folder,
  Microscope,
  Sparkles,
  X,
  Layers,
  FileCode,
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

export const ResearchHighlights: React.FC = () => {
  const { locale, t } = useTranslation();
  const [selectedCenter, setSelectedCenter] = useState<ResearchCenterData | null>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCenter(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const rcKeyMap: Record<string, string> = {
    'res-ai': 'rcAi',
    'res-cyber': 'rcCyber',
    'res-robotics': 'rcRobotics',
    'res-agri': 'rcAgri',
    'res-gov': 'rcGov',
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold text-[#16E0BD] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#16E0BD]" />
              {t('research.badge', 'Applied Discovery')}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              {t('research.title', '5 Applied Research Centers')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              {t(
                'research.subtitle',
                'Solving real-world agricultural, healthcare, and governmental challenges through advanced technology and local partnerships.'
              )}
            </p>
          </div>
          <Link
            href={`/${locale}/research`}
            className="text-xs font-bold text-[#00C2FF] hover:text-[#16E0BD] flex items-center gap-1.5 transition"
          >
            {t('research.viewAll', 'All Research Labs')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 5 Applied Research Centers as Tech Folder Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {RESEARCH_CENTERS.map((rc, idx) => {
            const rcKey = rcKeyMap[rc.id];
            const name = rcKey ? t(`research.${rcKey}.name`, rc.name) : rc.name;
            const tagline = rcKey ? t(`research.${rcKey}.tagline`, rc.tagline) : rc.tagline;

            return (
              <div
                key={rc.id}
                onClick={() => setSelectedCenter(rc)}
                className="group relative rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800 p-6 flex flex-col justify-between space-y-4 shadow-xl shadow-slate-950/60 hover:shadow-2xl hover:shadow-[#16E0BD]/20 hover:-translate-y-1.5 hover:border-[#16E0BD]/70 transition-all duration-300 overflow-hidden cursor-pointer"
              >
                {/* Folder Top Tab */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 group-hover:text-[#16E0BD] transition">
                    <Folder className="w-3.5 h-3.5 text-[#16E0BD]" />
                    <span>Research Center 0{idx + 1}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                    {rc.id.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-bold text-base text-white group-hover:text-[#16E0BD] transition">
                    <div className="p-2 rounded-xl bg-[#16E0BD]/10 text-[#16E0BD] group-hover:bg-[#16E0BD] group-hover:text-[#0A2540] transition">
                      <FlaskConical className="w-4 h-4" />
                    </div>
                    <span className="leading-snug">{name}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{tagline}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-mono">
                    {t('research.lead', 'Lead')}: <span className="text-slate-300 font-semibold">{rc.leadDirector}</span>
                  </span>
                  <span className="text-[#16E0BD] font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                    Explore Lab <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECOND PAGE MODAL FOR RESEARCH CENTER (On Homepage Touch) */}
      {selectedCenter && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedCenter(null)}
        >
          <div
            className="bg-[#07172B] border border-slate-700/90 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-6 shadow-2xl animate-in zoom-in-95 duration-200 my-8 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[#16E0BD]/15 text-[#16E0BD] flex items-center justify-center shadow-lg shadow-[#16E0BD]/20 shrink-0 border border-[#16E0BD]/30">
                  <FlaskConical className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#16E0BD] uppercase tracking-wider block">
                    Applied Research Center & Experimental Lab
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    {selectedCenter.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Lead Director: <strong className="text-slate-200">{selectedCenter.leadDirector}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCenter(null)}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: Core Research Categories */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#16E0BD]" />
                    <span>Core Research Domains & Specializations</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Active experimental research pipelines and applied laboratory initiatives
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] text-[10px] font-bold border border-[#16E0BD]/20">
                  6 Research Domains
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {(RESEARCH_CATEGORIES_MAP[selectedCenter.id] ||
                  selectedCenter.focusAreas.map((area, idx) => ({
                    name: area,
                    focus: `Applied experimental research and engineering prototype development in ${area}.`,
                    tag: `Lab Domain 0${idx + 1}`,
                  }))
                ).map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 hover:border-[#16E0BD]/60 hover:bg-slate-800 transition flex flex-col justify-between space-y-2 group/cat"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#16E0BD] text-[#0A2540] font-black text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-white text-xs group-hover/cat:text-[#16E0BD] transition">
                          {cat.name}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700 font-semibold">
                        {cat.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug pl-8">
                      {cat.focus}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Mission */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Research Mission & Strategic Objective
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedCenter.strategicObjective}
              </p>
            </div>

            {/* Section 3: Projects */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                <FileCode className="w-4 h-4 text-[#00C2FF]" />
                <span>Active Research Projects & Prototypes</span>
              </div>

              <div className="space-y-3">
                {selectedCenter.activeProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-700 transition"
                  >
                    <div className="space-y-1.5 max-w-md">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="font-bold text-white text-sm">{proj.title}</h5>
                        <span className="px-2 py-0.5 rounded bg-[#16E0BD]/10 text-[#16E0BD] text-[10px] font-mono font-bold">
                          {proj.status}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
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
    </section>
  );
};