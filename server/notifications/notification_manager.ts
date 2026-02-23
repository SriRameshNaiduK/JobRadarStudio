import { Config } from '../config/settings.js';
import { Job } from '../core/database.js';

export class NotificationManager {
  config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  async notify(jobs: Job[]) {
    if (jobs.length === 0) return;
    
    console.log(`Would send notifications for ${jobs.length} jobs.`);
    
    if (this.config.notifications.telegram.enabled) {
      console.log('Sending Telegram notification...');
    }
    if (this.config.notifications.email.enabled) {
      console.log('Sending Email notification...');
    }
  }
}
