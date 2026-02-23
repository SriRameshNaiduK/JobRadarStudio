import fs from 'fs';
import path from 'path';
import yaml from 'yaml';

export interface Config {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  resume: {
    path: string;
    text: string;
  };
  job_criteria: {
    titles: string[];
    exclude_titles: string[];
    locations: string[];
    include_remote_worldwide: boolean;
    experience: {
      min_years: number;
      max_years: number;
    };
    salary: {
      min: number;
      currency: string;
    };
    job_types: string[];
    target_companies: string[];
    exclude_companies: string[];
    skills: {
      required: string[];
      preferred: string[];
    };
  };
  notifications: {
    email: {
      enabled: boolean;
      address: string;
      frequency: string;
    };
    telegram: {
      enabled: boolean;
      bot_token: string;
      chat_id: string;
    };
    slack: {
      enabled: boolean;
      webhook_url: string;
    };
  };
  scanning: {
    interval_minutes: number;
    sources: string[];
  };
}

export function loadConfig(): Config {
  const configPath = path.join(process.cwd(), 'server', 'config', 'profile.yaml');
  if (!fs.existsSync(configPath)) {
    throw new Error('Config file not found at ' + configPath);
  }
  const file = fs.readFileSync(configPath, 'utf8');
  return yaml.parse(file) as Config;
}
