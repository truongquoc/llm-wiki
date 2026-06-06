import React from 'react';
import { Briefcase, Languages, TrendingUp, Cpu, FlaskConical, LayoutDashboard, Search, Sparkles, Folder } from 'lucide-react';

interface SidebarProps {
  domains: string[];
  activeDomain: string;
  setActiveDomain: (domain: string) => void;
}

const DOMAIN_ICONS: Record<string, any> = {
  business: { icon: Briefcase, className: 'domain-business' },
  language: { icon: Languages, className: 'domain-language' },
  'language-learning': { icon: Languages, className: 'domain-language' },
  market: { icon: TrendingUp, className: 'domain-market' },
  technical: { icon: Cpu, className: 'domain-technical' },
  research: { icon: FlaskConical, className: 'domain-research' },
};

export function Sidebar({ domains, activeDomain, setActiveDomain }: SidebarProps) {
  return (
    <aside className="sidebar flex flex-col h-full bg-[#0d0f14] border-r border-[#1f2229]">
      <div className="logo-container p-6 border-b border-[#1f2229]">
        <div className="flex items-center gap-3">
          <div className="logo-icon bg-indigo-600 p-2 rounded-lg">
            <Sparkles size={20} color="#fff" />
          </div>
          <div className="logo-text text-xl font-bold text-white tracking-wide">LLM Wiki</div>
        </div>
      </div>

      <div className="nav-section p-4">
        <div className="nav-section-title text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-2">Overview</div>
        <div 
          className={`nav-item flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${activeDomain === 'dashboard' ? 'bg-indigo-600/10 text-indigo-400' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}
          onClick={() => setActiveDomain('dashboard')}
        >
          <LayoutDashboard size={18} />
          <span className="font-medium">Dashboard</span>
        </div>
        <div className="nav-item flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors text-gray-400 hover:text-gray-200 hover:bg-white/5">
          <Search size={18} />
          <span className="font-medium">Search Graph</span>
        </div>
      </div>

      <div className="nav-section p-4 flex-1 overflow-y-auto">
        <div className="nav-section-title text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-2">Knowledge Domains</div>
        {domains.map((domain) => {
          const config = DOMAIN_ICONS[domain] || { icon: Folder, className: 'domain-generic text-emerald-400' };
          const Icon = config.icon;
          const label = domain.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
          
          return (
            <div
              key={domain}
              className={`nav-item flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${activeDomain === domain ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}
              onClick={() => setActiveDomain(domain)}
            >
              <Icon size={18} className={config.className} />
              <span className="font-medium">{label}</span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
