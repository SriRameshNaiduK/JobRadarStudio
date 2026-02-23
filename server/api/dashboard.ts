import { Router } from 'express';
import { getRecentJobs, getJobByHash, updateUserStatus, getStats, getCompanyBreakdown } from '../core/database.js';
import archiver from 'archiver';
import path from 'path';
import fs from 'fs';

const router = Router();

router.get('/download', (req, res) => {
  const archive = archiver('zip', { zlib: { level: 9 } });
  res.attachment('job-radar.zip');
  
  archive.on('error', (err) => {
    res.status(500).send({ error: err.message });
  });

  archive.pipe(res);

  const cwd = process.cwd();
  
  // Add directories
  if (fs.existsSync(path.join(cwd, 'src'))) {
    archive.directory(path.join(cwd, 'src'), 'src');
  }
  if (fs.existsSync(path.join(cwd, 'server'))) {
    archive.directory(path.join(cwd, 'server'), 'server');
  }
  
  // Add specific files
  const files = [
    'package.json', 
    'tsconfig.json', 
    'vite.config.ts', 
    'server.ts', 
    '.env.example', 
    'index.html', 
    'metadata.json',
    'README.md'
  ];
  
  for (const file of files) {
    const filePath = path.join(cwd, file);
    if (fs.existsSync(filePath)) {
      archive.file(filePath, { name: file });
    }
  }

  archive.finalize();
});

router.get('/jobs', (req, res) => {
  const hours = parseInt(req.query.hours as string) || 240; // Default 10 days for demo
  const minScore = parseFloat(req.query.min_score as string) || 0.4;
  const platform = req.query.platform as string;
  const search = req.query.search as string;
  
  const jobs = getRecentJobs(hours, minScore, platform, search);
  res.json(jobs);
});

router.get('/job/:hash', (req, res) => {
  const job = getJobByHash(req.params.hash);
  if (job) {
    res.json(job);
  } else {
    res.status(404).json({ error: 'Job not found' });
  }
});

router.post('/job/:hash/status', (req, res) => {
  const { status, notes } = req.body;
  updateUserStatus(req.params.hash, status, notes);
  res.json({ success: true });
});

router.get('/stats', (req, res) => {
  res.json(getStats());
});

router.get('/companies', (req, res) => {
  res.json(getCompanyBreakdown());
});

export default router;
