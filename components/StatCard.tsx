
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  trend: number;
  icon: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, trend, icon }) => (
  <div className="bento-card p-7 group relative overflow-hidden">
    <div className="flex items-center justify-between mb-6 relative z-10">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500" style={{ backgroundColor: 'var(--brand-accent)', color: 'var(--brand-primary)' }}>
        <i className={`fas ${icon} text-2xl`}></i>
      </div>
      <div className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider ${trend >= 0 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
        <i className={`fas ${trend >= 0 ? 'fa-caret-up' : 'fa-caret-down'}`}></i>
        <span>{Math.abs(trend)}%</span>
      </div>
    </div>
    
    <div className="relative z-10">
      <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{label}</h3>
      <p className="text-3xl font-black text-slate-900 tracking-tighter group-hover:text-[var(--brand-primary)] transition-colors duration-300">
        {value}
      </p>
    </div>

    {/* Subtle Background Decoration */}
    <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-[0.03] blur-2xl group-hover:opacity-[0.08] transition-opacity duration-500" style={{ backgroundColor: 'var(--brand-primary)' }}></div>
  </div>
);

export default StatCard;
