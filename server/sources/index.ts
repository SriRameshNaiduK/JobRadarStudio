import { Config } from '../config/settings.js';
import { GreenhouseSource } from './greenhouse.js';
import { LeverSource } from './lever.js';
import { AshbySource } from './ashby.js';

export function initSources(config: Config) {
  const sources = [];
  const enabled = config.scanning.sources;
  
  if (enabled.includes('greenhouse')) sources.push(new GreenhouseSource());
  if (enabled.includes('lever')) sources.push(new LeverSource());
  if (enabled.includes('ashby')) sources.push(new AshbySource());
  
  return sources;
}
