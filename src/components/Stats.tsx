import React from 'react';
import { Briefcase, Calendar, Target, Zap } from 'lucide-react';

export function Stats({ stats }: { stats: any }) {
  const items = [
    { label: 'Total Jobs', value: stats.total_jobs, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: "Today's Jobs", value: stats.today_jobs, icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Avg Match Score', value: `${(stats.avg_score * 100).toFixed(0)}%`, icon: Target, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'High Matches (80%+)', value: stats.high_matches, icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item, i) => (
        <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${item.bg} ${item.color}`}>
            <item.icon className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-medium text-gray-500">{item.label}</div>
            <div className="text-2xl font-semibold text-gray-900">{item.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
