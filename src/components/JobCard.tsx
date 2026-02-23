import React from 'react';
import { MapPin, Building2, ExternalLink, Clock, XCircle, Bookmark } from 'lucide-react';

export function JobCard({ job, onStatusChange }: { job: any, onStatusChange: () => void }) {
  const score = Math.round(job.match_score * 100);
  
  let scoreColor = 'bg-gray-100 text-gray-800';
  if (score >= 80) scoreColor = 'bg-emerald-100 text-emerald-800';
  else if (score >= 60) scoreColor = 'bg-blue-100 text-blue-800';
  else if (score >= 40) scoreColor = 'bg-amber-100 text-amber-800';

  const platformColors: Record<string, string> = {
    workday: 'bg-blue-50 text-blue-700 border-blue-200',
    greenhouse: 'bg-green-50 text-green-700 border-green-200',
    lever: 'bg-purple-50 text-purple-700 border-purple-200',
    ashby: 'bg-pink-50 text-pink-700 border-pink-200',
    direct: 'bg-gray-50 text-gray-700 border-gray-200',
  };
  const pColor = platformColors[job.application_platform] || platformColors.direct;

  const handleStatus = async (status: string) => {
    await fetch(`/api/job/${job.hash}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    onStatusChange();
  };

  const timeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border p-6 transition-all hover:shadow-md ${job.user_status === 'rejected' ? 'opacity-50 grayscale' : 'border-gray-200'}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${scoreColor}`}>
              {score}% Match
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${pColor} capitalize`}>
              {job.application_platform}
            </span>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              {job.company}
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {job.location} {job.remote && '(Remote)'}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {timeAgo(job.discovered_at)}
            </div>
          </div>

          <div className="flex gap-2 text-xs">
            {Object.entries(job.match_details).map(([key, val]) => {
              if (key === 'similarity_score' || key === 'excluded') return null;
              return (
                <span key={key} className="bg-gray-50 text-gray-600 px-2 py-1 rounded border border-gray-100">
                  {key.replace('_match', '')}: {Math.round(val as number)}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 min-w-[140px]">
          <a
            href={job.application_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            onClick={() => handleStatus('applied')}
          >
            Apply Now
            <ExternalLink className="w-4 h-4" />
          </a>
          
          <div className="flex gap-2">
            <button
              onClick={() => handleStatus('saved')}
              className={`flex-1 flex justify-center p-2 rounded-lg border transition-colors ${job.user_status === 'saved' ? 'bg-amber-50 border-amber-200 text-amber-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              title="Save for later"
            >
              <Bookmark className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleStatus('rejected')}
              className={`flex-1 flex justify-center p-2 rounded-lg border transition-colors ${job.user_status === 'rejected' ? 'bg-red-50 border-red-200 text-red-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              title="Reject"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
