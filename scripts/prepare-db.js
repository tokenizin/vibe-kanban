#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const { seedDatabase } = require('./starworld/seed-dev-database');

const checkMode = process.argv.includes('--check');
const skipSeed = process.argv.includes('--skip-seed');

const ROOT = path.join(__dirname, '..');
const BACKEND_DIR = path.join(ROOT, 'crates', 'db');
const DEV_ASSETS_SEED = path.join(ROOT, 'dev_assets_seed');
const DEV_ASSETS = path.join(ROOT, 'dev_assets');
const TEMP_DB = path.join(BACKEND_DIR, 'prepare_db.sqlite');
const SEED_DB = path.join(DEV_ASSETS_SEED, 'db.v2.sqlite');

console.log(
  checkMode
    ? 'Checking SQLx prepared queries...'
    : 'Preparing database for SQLx and StarWORLD rollout seed...'
);

function runMigrations(dbPath) {
  const databaseUrl = `sqlite:${path.resolve(dbPath)}`;
  console.log(`Running migrations on ${databaseUrl}`);
  execSync('cargo sqlx migrate run', {
    stdio: 'inherit',
    cwd: BACKEND_DIR,
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });
}

function runSqlxPrepare() {
  const sqlxCommand = checkMode ? 'cargo sqlx prepare --check' : 'cargo sqlx prepare';
  console.log(checkMode ? 'Checking prepared queries...' : 'Preparing queries...');
  execSync(sqlxCommand, {
    stdio: 'inherit',
    cwd: BACKEND_DIR,
    env: { ...process.env, DATABASE_URL: `sqlite:${path.resolve(TEMP_DB)}` },
  });
}

function ensureDevAssetsSeedConfig() {
  const seedConfig = path.join(DEV_ASSETS_SEED, 'config.json');
  if (!fs.existsSync(seedConfig)) {
    fs.mkdirSync(DEV_ASSETS_SEED, { recursive: true });
    fs.writeFileSync(
      seedConfig,
      JSON.stringify(
        {
          theme: 'light',
          executor: { type: 'claude' },
          disclaimer_acknowledged: true,
          onboarding_acknowledged: true,
          sound_alerts: true,
          sound_file: 'abstract-sound4',
          push_notifications: true,
          editor: { editor_type: 'VS_CODE', custom_command: null },
          github: { token: '', default_pr_base: 'main' },
        },
        null,
        2
      )
    );
  }
}

function seedDevDatabase() {
  ensureDevAssetsSeedConfig();
  fs.mkdirSync(DEV_ASSETS_SEED, { recursive: true });

  if (fs.existsSync(SEED_DB)) {
    fs.unlinkSync(SEED_DB);
  }
  fs.writeFileSync(SEED_DB, '');

  runMigrations(SEED_DB);

  console.log('Seeding StarWORLD rollout program...');
  seedDatabase(SEED_DB);

  if (fs.existsSync(DEV_ASSETS)) {
    const liveDb = path.join(DEV_ASSETS, 'db.v2.sqlite');
    fs.copyFileSync(SEED_DB, liveDb);
    console.log(`Refreshed live dev database at ${liveDb}`);
  }
}

process.chdir(BACKEND_DIR);

try {
  // Step 1: SQLx offline query preparation (temporary DB)
  fs.writeFileSync(TEMP_DB, '');
  runMigrations(TEMP_DB);
  runSqlxPrepare();

  // Step 2: StarWORLD rollout seed for local development
  if (!checkMode && !skipSeed) {
    seedDevDatabase();
  }

  console.log(
    checkMode ? 'SQLx check complete!' : 'Database preparation complete!'
  );
} finally {
  if (fs.existsSync(TEMP_DB)) {
    fs.unlinkSync(TEMP_DB);
  }
}
