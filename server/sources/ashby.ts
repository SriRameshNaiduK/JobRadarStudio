import axios from 'axios';
import crypto from 'crypto';
import { BaseJobSource } from './base_source.js';
import { Job } from '../core/database.js';

export class AshbySource extends BaseJobSource {
  companies = ['notion', 'linear'];

  constructor() {
    super('ashby');
  }

  async search(query: string, location?: string): Promise<Job[]> {
    const jobs: Job[] = [];
    for (const company of this.companies) {
      try {
        const res = await axios.get(`https://api.ashbyhq.com/posting-api/job-board/${company}`);
        for (const job of res.data.jobs || []) {
          if (job.title.toLowerCase().includes(query.toLowerCase())) {
            const jobLoc = job.location || 'Remote';
            if (!location || jobLoc.toLowerCase().includes(location.toLowerCase()) || jobLoc.toLowerCase().includes('remote')) {
              const hash = crypto.createHash('md5').update(`${company}${job.title}${jobLoc}`).digest('hex');
              jobs.push({
                hash,
                id: job.id,
                title: job.title,
                company: company,
                location: jobLoc,
                description: '',
                source: this.name,
                source_url: job.jobUrl,
                application_url: job.jobUrl,
                application_platform: 'ashby',
                remote: jobLoc.toLowerCase().includes('remote'),
                match_score: 0,
                match_details: {},
                discovered_at: new Date().toISOString(),
                notified: false,
                user_status: 'new'
              });
            }
          }
        }
      } catch (e) {
        // Ignore errors
      }
    }
    return jobs;
  }
}
