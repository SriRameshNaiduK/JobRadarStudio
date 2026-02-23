import axios from 'axios';
import crypto from 'crypto';
import { BaseJobSource } from './base_source.js';
import { Job } from '../core/database.js';

export class GreenhouseSource extends BaseJobSource {
  companies = ['stripe', 'discord', 'twitch'];

  constructor() {
    super('greenhouse');
  }

  async search(query: string, location?: string): Promise<Job[]> {
    const jobs: Job[] = [];
    for (const company of this.companies) {
      try {
        const res = await axios.get(`https://boards-api.greenhouse.io/v1/boards/${company}/jobs`);
        for (const job of res.data.jobs || []) {
          if (job.title.toLowerCase().includes(query.toLowerCase())) {
            const jobLoc = job.location?.name || 'Remote';
            if (!location || jobLoc.toLowerCase().includes(location.toLowerCase()) || jobLoc.toLowerCase().includes('remote')) {
              const hash = crypto.createHash('md5').update(`${company}${job.title}${jobLoc}`).digest('hex');
              jobs.push({
                hash,
                id: job.id.toString(),
                title: job.title,
                company: company,
                location: jobLoc,
                description: '',
                source: this.name,
                source_url: job.absolute_url,
                application_url: job.absolute_url,
                application_platform: 'greenhouse',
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
        // Ignore errors for individual companies
      }
    }
    return jobs;
  }
}
