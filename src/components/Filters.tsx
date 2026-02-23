import React from 'react';
import { Search } from 'lucide-react';

export function Filters({ filters, setFilters }: { filters: any, setFilters: any }) {
  return (
    <div className="flex flex-col md:flex-row gap-4">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search jobs or companies..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </div>
      
      <div className="flex gap-4">
        <select
          className="px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          value={filters.platform}
          onChange={(e) => setFilters({ ...filters, platform: e.target.value })}
        >
          <option value="">All Platforms</option>
          <option value="greenhouse">Greenhouse</option>
          <option value="lever">Lever</option>
          <option value="workday">Workday</option>
          <option value="ashby">Ashby</option>
        </select>

        <select
          className="px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          value={filters.minScore}
          onChange={(e) => setFilters({ ...filters, minScore: parseFloat(e.target.value) })}
        >
          <option value={0.4}>Score &gt; 40%</option>
          <option value={0.6}>Score &gt; 60%</option>
          <option value={0.8}>Score &gt; 80%</option>
        </select>

        <select
          className="px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          value={filters.hours}
          onChange={(e) => setFilters({ ...filters, hours: parseInt(e.target.value) })}
        >
          <option value={24}>Last 24 Hours</option>
          <option value={72}>Last 3 Days</option>
          <option value={168}>Last 7 Days</option>
          <option value={240}>Last 10 Days</option>
          <option value={0}>All Time</option>
        </select>
      </div>
    </div>
  );
}
