import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  colorClass?: string;
  subtext?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, colorClass = "text-emerald-600", subtext }) => {
  return (
    <div className="group bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-lg transition-all duration-300 relative overflow-hidden">
      {/* Decorative background circle */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-5 group-hover:scale-150 transition-transform duration-500 ease-out ${colorClass.replace('text-', 'bg-')}`}></div>
      
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm font-semibold text-slate-500 tracking-wide uppercase">{title}</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-2 tracking-tight">{value}</h3>
          {subtext && (
            <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-50 text-slate-500">
              {subtext}
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-slate-50 shadow-sm group-hover:bg-white group-hover:shadow-md transition-all ${colorClass}`}>
          <Icon size={24} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
};