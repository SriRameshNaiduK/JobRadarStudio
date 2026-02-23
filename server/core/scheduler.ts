import cron from 'node-cron';
import { Config } from '../config/settings.js';
import { JobRadar } from './job_radar.js';

export function startScanner(config: Config) {
  const radar = new JobRadar(config);
  
  // Run immediately
  radar.scan().catch(console.error);

  // Schedule based on config
  const interval = config.scanning.interval_minutes;
  cron.schedule(`*/${interval} * * * *`, () => {
    console.log(`Running scheduled scan every ${interval} minutes`);
    radar.scan().catch(console.error);
  });
}
