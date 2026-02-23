import { Config } from '../config/settings.js';
import { Job } from './database.js';

export class JobMatcher {
  config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  match(job: Job): { score: number; details: Record<string, any> } {
    if (this.isExcluded(job)) {
      return { score: 0.0, details: { excluded: true, reason: 'Excluded by criteria' } };
    }

    const details: Record<string, number> = {};
    details.title_match = this.scoreTitle(job.title);
    details.location_match = this.scoreLocation(job.location, job.remote);
    details.skills_match = this.scoreSkills(job.description || '');
    details.company_match = this.scoreCompany(job.company);
    details.similarity_score = 15; // Mocked TF-IDF for now

    const total = Object.values(details).reduce((a, b) => a + b, 0);
    const normalized_score = Math.min(total / 100, 1.0);

    return { score: normalized_score, details };
  }

  isExcluded(job: Job): boolean {
    const titleLower = job.title.toLowerCase();
    for (const exclude of this.config.job_criteria.exclude_titles) {
      if (titleLower.includes(exclude.toLowerCase())) return true;
    }
    const companyLower = job.company.toLowerCase();
    for (const exclude of this.config.job_criteria.exclude_companies) {
      if (companyLower === exclude.toLowerCase()) return true;
    }
    return false;
  }

  scoreTitle(title: string): number {
    const titleLower = title.toLowerCase();
    for (const target of this.config.job_criteria.titles) {
      if (titleLower === target.toLowerCase()) return 30;
      if (titleLower.includes(target.toLowerCase())) return 18;
    }
    return 0;
  }

  scoreLocation(location: string, remote: boolean): number {
    if (remote && this.config.job_criteria.include_remote_worldwide) return 20;
    const locLower = location.toLowerCase();
    for (const target of this.config.job_criteria.locations) {
      if (locLower.includes(target.toLowerCase())) return 20;
    }
    return remote ? 20 : 0;
  }

  scoreSkills(description: string): number {
    const descLower = description.toLowerCase();
    let score = 0;
    for (const req of this.config.job_criteria.skills.required) {
      if (descLower.includes(req.toLowerCase())) score += 15 / this.config.job_criteria.skills.required.length;
    }
    for (const pref of this.config.job_criteria.skills.preferred) {
      if (descLower.includes(pref.toLowerCase())) score += 10 / this.config.job_criteria.skills.preferred.length;
    }
    return score;
  }

  scoreCompany(company: string): number {
    const compLower = company.toLowerCase();
    for (const target of this.config.job_criteria.target_companies) {
      if (compLower === target.toLowerCase()) return 10;
    }
    return 5;
  }
}
