import { Job } from '../core/database.js';

export abstract class BaseJobSource {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  abstract search(query: string, location?: string): Promise<Job[]>;

  async searchAllCriteria(criteria: any): Promise<Job[]> {
    const allJobs: Job[] = [];
    for (const title of criteria.titles) {
      for (const location of criteria.locations) {
        const jobs = await this.search(title, location);
        allJobs.push(...jobs);
      }
    }
    return allJobs;
  }
}
