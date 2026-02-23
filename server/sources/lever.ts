import axios from 'axios';
import crypto from 'crypto';
import { BaseJobSource } from './base_source.js';
import { Job } from '../core/database.js';

export class LeverSource extends BaseJobSource {
  companies = ['netflix', 'figma'];

  constructor() {
    super('lever');
  }

  async search(query: string, location?: string): Promise<Job[]> {
    const jobs: Job[] = [];
    for (const company of this.companies) {
      try {
        const res = await axios.get(`https://api.lever.co/v0/postings/${company}`);
        for (const job of res.data || []) {
          if (job.text.toLowerCase().includes(query.toLowerCase())) {
            const jobLoc = job.categories?.location || 'Remote';
            if (!location || jobLoc.toLowerCase().includes(location.toLowerCase()) || jobLoc.toLowerCase().includes('remote')) {
              const hash = crypto.createHash('md5').update(`${company}${job.text}${jobLoc}`).digest('hex');
              jobs.push({
                hash,
                id: job.id,
                title: job.text,
                company: company,
                location: jobLoc,
                description: job.descriptionPlain || '',
                source: this.name,
                source_url: job.hostedUrl,
                application_url: job.applyUrl,
                application_platform: 'lever',
                remote: jobLoc.toLowerCase().includes('remote') || job.workplaceType === 'remote',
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
