import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'jobs.db');
const db = new Database(dbPath);

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      hash TEXT PRIMARY KEY,
      id TEXT,
      title TEXT,
      company TEXT,
      location TEXT,
      description TEXT,
      source TEXT,
      source_url TEXT,
      application_url TEXT,
      application_platform TEXT,
      salary_min INTEGER,
      salary_max INTEGER,
      job_type TEXT,
      remote BOOLEAN,
      posted_date TEXT,
      match_score REAL,
      match_details TEXT,
      discovered_at TEXT,
      notified BOOLEAN DEFAULT 0,
      notified_at TEXT,
      user_status TEXT DEFAULT 'new',
      user_notes TEXT
    )
  `);
}

export interface Job {
  hash: string;
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  source: string;
  source_url: string;
  application_url: string;
  application_platform: string;
  salary_min?: number;
  salary_max?: number;
  job_type?: string;
  remote: boolean;
  posted_date?: string;
  match_score: number;
  match_details: Record<string, any>;
  discovered_at: string;
  notified: boolean;
  notified_at?: string;
  user_status: string;
  user_notes?: string;
}

export function jobExists(hash: string): boolean {
  const stmt = db.prepare('SELECT 1 FROM jobs WHERE hash = ?');
  return !!stmt.get(hash);
}

export function addJob(job: Job) {
  const stmt = db.prepare(`
    INSERT INTO jobs (
      hash, id, title, company, location, description, source, source_url,
      application_url, application_platform, salary_min, salary_max,
      job_type, remote, posted_date, match_score, match_details,
      discovered_at, notified, notified_at, user_status, user_notes
    ) VALUES (
      @hash, @id, @title, @company, @location, @description, @source, @source_url,
      @application_url, @application_platform, @salary_min, @salary_max,
      @job_type, @remote, @posted_date, @match_score, @match_details,
      @discovered_at, @notified, @notified_at, @user_status, @user_notes
    )
  `);
  
  stmt.run({
    ...job,
    remote: job.remote ? 1 : 0,
    notified: job.notified ? 1 : 0,
    match_details: JSON.stringify(job.match_details),
    salary_min: job.salary_min || null,
    salary_max: job.salary_max || null,
    job_type: job.job_type || null,
    posted_date: job.posted_date || null,
    notified_at: job.notified_at || null,
    user_notes: job.user_notes || null
  });
}

export function getUnnotifiedJobs(minScore: number): Job[] {
  const stmt = db.prepare('SELECT * FROM jobs WHERE notified = 0 AND match_score >= ?');
  const rows = stmt.all(minScore) as any[];
  return rows.map(row => ({
    ...row,
    remote: !!row.remote,
    notified: !!row.notified,
    match_details: JSON.parse(row.match_details)
  }));
}

export function markNotified(hash: string) {
  const stmt = db.prepare('UPDATE jobs SET notified = 1, notified_at = ? WHERE hash = ?');
  stmt.run(new Date().toISOString(), hash);
}

export function getRecentJobs(hours: number, minScore: number, platform?: string, search?: string): Job[] {
  let query = 'SELECT * FROM jobs WHERE match_score >= ?';
  const params: any[] = [minScore];
  
  if (hours > 0) {
    query += " AND discovered_at >= datetime('now', ?)";
    params.push(`-${hours} hours`);
  }
  
  if (platform) {
    query += ' AND application_platform = ?';
    params.push(platform);
  }
  
  if (search) {
    query += ' AND (title LIKE ? OR company LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  
  query += ' ORDER BY match_score DESC, discovered_at DESC';
  
  const stmt = db.prepare(query);
  const rows = stmt.all(...params) as any[];
  return rows.map(row => ({
    ...row,
    remote: !!row.remote,
    notified: !!row.notified,
    match_details: JSON.parse(row.match_details)
  }));
}

export function getJobByHash(hash: string): Job | undefined {
  const stmt = db.prepare('SELECT * FROM jobs WHERE hash = ?');
  const row = stmt.get(hash) as any;
  if (!row) return undefined;
  return {
    ...row,
    remote: !!row.remote,
    notified: !!row.notified,
    match_details: JSON.parse(row.match_details)
  };
}

export function updateUserStatus(hash: string, status: string, notes?: string) {
  if (notes !== undefined) {
    const stmt = db.prepare('UPDATE jobs SET user_status = ?, user_notes = ? WHERE hash = ?');
    stmt.run(status, notes, hash);
  } else {
    const stmt = db.prepare('UPDATE jobs SET user_status = ? WHERE hash = ?');
    stmt.run(status, hash);
  }
}

export function getStats() {
  const totalJobs = db.prepare('SELECT COUNT(*) as count FROM jobs').get() as {count: number};
  const todayJobs = db.prepare("SELECT COUNT(*) as count FROM jobs WHERE discovered_at >= date('now')").get() as {count: number};
  const avgScore = db.prepare('SELECT AVG(match_score) as avg FROM jobs').get() as {avg: number};
  const highMatches = db.prepare('SELECT COUNT(*) as count FROM jobs WHERE match_score >= 0.8').get() as {count: number};
  
  return {
    total_jobs: totalJobs.count,
    today_jobs: todayJobs.count,
    avg_score: avgScore.avg || 0,
    high_matches: highMatches.count
  };
}

export function getCompanyBreakdown() {
  const stmt = db.prepare('SELECT company, COUNT(*) as count FROM jobs GROUP BY company ORDER BY count DESC LIMIT 20');
  return stmt.all();
}
