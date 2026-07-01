#!/usr/bin/env node

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const {
  PROGRAM,
  FIXED_IDS,
  DEFAULT_CONTRACTS_PATH,
  flattenTasks,
  workstreamTags,
} = require('./rollout-seed-data');

function uuidToBlob(uuid) {
  const hex = uuid.replace(/-/g, '').toUpperCase();
  return `X'${hex}'`;
}

function taskUuid(taskId) {
  const hash = crypto.createHash('sha256').update(`starworld-rollout:${taskId}`).digest();
  hash[6] = (hash[6] & 0x0f) | 0x40;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.toString('hex').slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function tagUuid(tagName) {
  const hash = crypto.createHash('sha256').update(`starworld-tag:${tagName}`).digest();
  hash[6] = (hash[6] & 0x0f) | 0x40;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.toString('hex').slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function buildSeedSql(contractsPath) {
  const projectId = uuidToBlob(FIXED_IDS.project);
  const repoId = uuidToBlob(FIXED_IDS.repo);
  const projectRepoId = uuidToBlob(FIXED_IDS.projectRepo);
  const repoName = path.basename(contractsPath);
  const statements = ['PRAGMA foreign_keys = ON;'];

  statements.push(`
DELETE FROM tasks WHERE project_id = ${projectId};
DELETE FROM project_repos WHERE project_id = ${projectId};
DELETE FROM repos WHERE id = ${repoId};
DELETE FROM projects WHERE id = ${projectId};
`);

  statements.push(`
INSERT INTO projects (id, name, remote_project_id, default_agent_working_dir, created_at, updated_at)
VALUES (
  ${projectId},
  ${sqlString(PROGRAM.name)},
  NULL,
  ${sqlString(contractsPath)},
  datetime('now', 'subsec'),
  datetime('now', 'subsec')
);
`);

  statements.push(`
INSERT INTO repos (
  id, path, name, display_name,
  setup_script, cleanup_script, archive_script, copy_files,
  parallel_setup_script, dev_server_script,
  default_target_branch, default_working_dir,
  created_at, updated_at
)
VALUES (
  ${repoId},
  ${sqlString(contractsPath)},
  ${sqlString(repoName)},
  ${sqlString('StarWORLD Contracts')},
  NULL, NULL, NULL, NULL,
  0, NULL,
  ${sqlString('main')},
  NULL,
  datetime('now', 'subsec'),
  datetime('now', 'subsec')
);
`);

  statements.push(`
INSERT INTO project_repos (id, project_id, repo_id)
VALUES (${projectRepoId}, ${projectId}, ${repoId});
`);

  for (const tag of workstreamTags()) {
    const tagId = uuidToBlob(tagUuid(tag.tag_name));
    statements.push(`
INSERT OR REPLACE INTO tags (id, tag_name, content, created_at, updated_at)
VALUES (
  ${tagId},
  ${sqlString(tag.tag_name)},
  ${sqlString(tag.content)},
  datetime('now', 'subsec'),
  datetime('now', 'subsec')
);
`);
  }

  for (const task of flattenTasks()) {
    const taskId = uuidToBlob(taskUuid(task.id));
    statements.push(`
INSERT INTO tasks (id, project_id, title, description, status, parent_workspace_id, created_at, updated_at)
VALUES (
  ${taskId},
  ${projectId},
  ${sqlString(task.title)},
  ${sqlString(task.description)},
  ${sqlString(task.status)},
  NULL,
  datetime('now', 'subsec'),
  datetime('now', 'subsec')
);
`);
  }

  return statements.join('\n');
}

function seedDatabase(dbPath, options = {}) {
  const contractsPath = options.contractsPath || DEFAULT_CONTRACTS_PATH;

  if (!fs.existsSync(dbPath)) {
    throw new Error(`Database not found: ${dbPath}`);
  }

  if (!fs.existsSync(contractsPath)) {
    console.warn(
      `Warning: contracts repo not found at ${contractsPath} — seeding project anyway`
    );
  }

  const sql = buildSeedSql(contractsPath);
  execFileSync('sqlite3', [dbPath], { input: sql, stdio: ['pipe', 'pipe', 'inherit'] });

  const taskCount = flattenTasks().length;
  console.log(`Seeded StarWORLD rollout into ${dbPath}`);
  console.log(`  Project: ${PROGRAM.name}`);
  console.log(`  Repo: ${contractsPath}`);
  console.log(`  Tasks: ${taskCount}`);
}

module.exports = { seedDatabase, buildSeedSql, taskUuid };

if (require.main === module) {
  const dbPath = process.argv[2];
  if (!dbPath) {
    console.error('Usage: node seed-dev-database.js <path-to-db.v2.sqlite>');
    process.exit(1);
  }
  seedDatabase(path.resolve(dbPath));
}
