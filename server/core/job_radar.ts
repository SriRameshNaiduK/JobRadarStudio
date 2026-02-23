import { Config } from '../config/settings.js';
import { jobExists, addJob, markNotified, Job } from './database.js';
import { JobMatcher } from './matcher.js';
import { LinkResolver } from './link_resolver.js';
import { NotificationManager } from '../notifications/notification_manager.js';
import { initSources } from '../sources/index.js';

export class JobRadar {
  config: Config;
  matcher: JobMatcher;
  resolver: LinkResolver;
  notifier: NotificationManager;
  sources: any[];

  constructor(config: Config) {
    this.config = config;
    this.matcher = new JobMatcher(config);
    this.resolver = new LinkResolver();
    this.notifier = new NotificationManager(config);
    this.sources = initSources(config);
  }

  async scan() {
    console.log('Starting scan cycle...');
    const newJobs: Job[] = [];

    for (const source of this.sources) {
      try {
        const jobs = await source.searchAllCriteria(this.config.job_criteria);
        for (const job of jobs) {
          if (jobExists(job.hash)) {
            continue;
          }

          const { score, details } = this.matcher.match(job);
          
          if (score < 0.4 || details.excluded) {
            continue;
          }

          const { url, platform } = await this.resolver.resolve(job.source_url);
          job.application_url = url;
          job.application_platform = platform;
          job.match_score = score;
          job.match_details = details;

          addJob(job);
          newJobs.push(job);
        }
      } catch (err) {
        console.error(`Error scanning source ${source.name}:`, err);
      }
    }

    if (newJobs.length > 0) {
      await this.notifier.notify(newJobs);
      for (const job of newJobs) {
        markNotified(job.hash);
      }
    }
    console.log(`Scan cycle complete. Found ${newJobs.length} new matching jobs.`);
    return newJobs;
  }
}
