import React, { useState, useEffect } from 'react';
import { Stats } from './Stats';
import { Filters } from './Filters';
import { JobCard } from './JobCard';
import { Loader2 } from 'lucide-react';

export function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    hours: 240,
    minScore: 0.4,
    platform: '',
    search: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        hours: filters.hours.toString(),
        min_score: filters.minScore.toString(),
        ...(filters.platform && { platform: filters.platform }),
        ...(filters.search && { search: filters.search })
      });
      
      const [jobsRes, statsRes] = await Promise.all([
        fetch(`/api/jobs?${params}`),
        fetch('/api/stats')
      ]);
      
      setJobs(await jobsRes.json());
      setStats(await statsRes.json());
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5 * 60 * 1000); // 5 mins
    return () => clearInterval(interval);
  }, [filters]);

  return (
    <div className="space-y-6">
      {stats && <Stats stats={stats} />}
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <Filters filters={filters} setFilters={setFilters} />
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200 border-dashed">
            No jobs found matching your criteria.
          </div>
        ) : (
          jobs.map(job => (
            <JobCard key={job.hash} job={job} onStatusChange={fetchData} />
          ))
        )}
      </div>
    </div>
  );
}
