/**
 * StarWORLD Mainnet Rollout seed data.
 *
 * Sources:
 * - docs/starworld/rollout-spreadsheet.xlsx (Task Breakdown, Stage Gates)
 * - docs/starworld/rollout-gantt.html (Track A/B phases, gates, milestones)
 * - contracts/docs/rollout-operations.md (post-launch operations)
 */

const PROGRAM = {
  name: 'StarWORLD Mainnet Rollout',
  scr: 'SCR-2026-06-27-010',
  networks: 'BSC Mainnet (56) + StarCHAIN (1578)',
  timeline: '2026-06-29 – 2026-09-04 (68 days)',
  operationsWindow: '2026-08-18 – 2026-08-25 (buffer week)',
};

const STAGE_GATES = [
  { id: 'G1', name: 'Architecture Approved', deadline: '2026-07-10', task: 'TASK-MAINNET-002' },
  { id: 'G2', name: 'Runbooks Ready', deadline: '2026-08-03', task: 'TASK-MAINNET-006' },
  { id: 'G3', name: 'Rehearsal Complete', deadline: '2026-08-13', task: 'TASK-MAINNET-007' },
  { id: 'G4', name: 'Security Cleared', deadline: '2026-08-24', task: 'TASK-MAINNET-008' },
  { id: 'G5', name: 'StarCHAIN Go', deadline: '2026-08-25', task: 'TASK-MAINNET-009' },
  { id: 'G6', name: 'BSC Go', deadline: '2026-08-27', task: 'TASK-MAINNET-010' },
  { id: 'G7', name: 'Stabilized', deadline: '2026-09-04', task: 'TASK-MAINNET-011' },
];

const WORKSTREAMS = [
  'architecture',
  'infrastructure',
  'smart_contracts',
  'bridge',
  'release',
  'qa_security',
  'post_launch',
  'operations',
  'governance',
];

/** Main rollout tasks from spreadsheet Task Breakdown sheet. */
const MAIN_TASKS = [
  {
    id: 'TASK-MAINNET-001',
    title: 'Discovery & Alignment',
    workstream: 'architecture',
    agent: 'technical_architect',
    start: '2026-06-29',
    end: '2026-07-03',
    deliverables: 'Architecture discovery doc, governance contacts, allowlist requests',
    ac: 'AC-1',
    risk: 'Medium',
    track: 'A',
    ganttPhase: 'A1 Pre-flight',
  },
  {
    id: 'TASK-MAINNET-002',
    title: 'Architecture Sign-Off',
    workstream: 'architecture',
    agent: 'technical_architect',
    start: '2026-07-06',
    end: '2026-07-10',
    deps: ['TASK-MAINNET-001'],
    deliverables: 'Signed architecture doc, parameter matrix, decision log',
    ac: 'AC-2',
    risk: 'Low',
    track: 'A',
    gate: 'G1',
    ganttPhase: 'A1 Pre-flight',
  },
  {
    id: 'TASK-MAINNET-003',
    title: 'Environment & Access Setup',
    workstream: 'infrastructure',
    agent: 'developer',
    start: '2026-07-06',
    end: '2026-07-09',
    deps: ['TASK-MAINNET-001'],
    deliverables: 'Production RPC endpoints, deployer keys, CI/CD',
    ac: 'AC-3',
    risk: 'Medium',
    track: 'A',
    ganttPhase: 'A1 Pre-flight',
  },
  {
    id: 'TASK-MAINNET-004',
    title: 'Contract Finalization',
    workstream: 'smart_contracts',
    agent: 'developer',
    start: '2026-07-13',
    end: '2026-07-20',
    deps: ['TASK-MAINNET-002'],
    deliverables: 'Finalized contracts, verified on testnet, gas reports',
    ac: 'AC-4',
    risk: 'High',
    track: 'A',
    ganttPhase: 'A2 Parallel Build',
  },
  {
    id: 'TASK-MAINNET-005',
    title: 'Bridge Design & Integration',
    workstream: 'bridge',
    agent: 'developer',
    start: '2026-07-21',
    end: '2026-07-30',
    deps: ['TASK-MAINNET-004'],
    deliverables: 'Bridge protocol design, integration tests',
    ac: 'AC-5',
    risk: 'High',
    track: 'A/B',
    ganttPhase: 'A2/A4 Bridge worktree',
  },
  {
    id: 'TASK-MAINNET-006',
    title: 'Deployment Plan & Runbooks',
    workstream: 'release',
    agent: 'tech_lead',
    start: '2026-07-27',
    end: '2026-08-03',
    deps: ['TASK-MAINNET-005'],
    deliverables: 'Deployment runbooks, rollback procedures, monitoring',
    ac: 'AC-6',
    risk: 'Medium',
    track: 'A',
    gate: 'G2',
    ganttPhase: 'A1 Runbook creation',
  },
  {
    id: 'TASK-MAINNET-007',
    title: 'Testnet Rehearsal',
    workstream: 'qa_security',
    agent: 'qa_engineer',
    start: '2026-08-04',
    end: '2026-08-13',
    deps: ['TASK-MAINNET-003', 'TASK-MAINNET-006'],
    deliverables: 'Rehearsal report, test results, tx hashes',
    ac: 'AC-7',
    risk: 'High',
    track: 'A',
    gate: 'G3',
    ganttPhase: 'A3 Integration + Testnet Rehearsal',
  },
  {
    id: 'TASK-MAINNET-008',
    title: 'Security Review & Fixes',
    workstream: 'qa_security',
    agent: 'qa_engineer',
    start: '2026-08-14',
    end: '2026-08-24',
    deps: ['TASK-MAINNET-007'],
    deliverables: 'Security report, Slither/Mythril results, fix patches',
    ac: 'AC-8',
    risk: 'Critical',
    track: 'A',
    gate: 'G4',
    ganttPhase: 'A4 Security Analysis',
  },
  {
    id: 'TASK-MAINNET-009',
    title: 'Mainnet StarCHAIN',
    workstream: 'release',
    agent: 'developer',
    start: '2026-08-25',
    end: '2026-08-26',
    deps: ['TASK-MAINNET-008'],
    deliverables: 'Deployed contracts, verified source, E2E tests',
    ac: 'AC-9',
    risk: 'Critical',
    track: 'B',
    gate: 'G5',
    ganttPhase: 'B3 StarCHAIN Deploy',
  },
  {
    id: 'TASK-MAINNET-010',
    title: 'Mainnet BSC',
    workstream: 'release',
    agent: 'developer',
    start: '2026-08-27',
    end: '2026-08-28',
    deps: ['TASK-MAINNET-008'],
    deliverables: 'Deployed contracts, verified source, E2E tests',
    ac: 'AC-10',
    risk: 'Critical',
    track: 'A',
    gate: 'G6',
    ganttPhase: 'A5 BSC Mainnet Deploy',
  },
  {
    id: 'TASK-MAINNET-011',
    title: 'Post-Launch Monitoring',
    workstream: 'post_launch',
    agent: 'tech_lead',
    start: '2026-08-31',
    end: '2026-09-04',
    deps: ['TASK-MAINNET-009', 'TASK-MAINNET-010'],
    deliverables: 'Monitoring dashboards, incident reports, retrospective',
    ac: 'AC-11',
    risk: 'Medium',
    track: 'A/B',
    gate: 'G7',
    ganttPhase: 'A6/B5 Stabilize & Monitor',
  },
];

/** Sub-steps keyed by parent task id. */
const SUBTASKS = {
  'TASK-MAINNET-004': [
    'Audit all contracts for mainnet readiness',
    'Finalize constructor arguments per parameters.md',
    'Validate UUPS upgrade safety (all proxy contracts)',
    'Run gas reports and optimize',
    'Verify all contracts on Sepolia testnet',
    'Deploy missing contracts to testnets',
  ],
  'TASK-MAINNET-007': [
    'Token transfers (Sepolia, BSC Testnet, StarCHAIN Testnet)',
    'Contract state verification on all testnets',
    'AA UserOp flow (wallet creation → fund → execute → paymaster)',
    'Bridge simulation (lock/mint → burn/unlock round trip)',
    'Full E2E membership flow (buy → upgrade → earn XP → redeem)',
    'Deployment dry run (full mainnet sequence simulation)',
    'Rehearsal report compilation',
  ],
  'TASK-MAINNET-009': [
    'Pre-deployment governance verification',
    'Deploy EntryPoint v0.7 (pre-deployed check)',
    'Deploy StarWalletAA implementation',
    'Deploy Paymaster',
    'Deploy VenueOnboardingKit',
    'Deploy Bridge contracts',
    'Assign roles (MINTER, PAUSER, ADMIN)',
    'Transfer proxy admin to multisig',
    'Verify all contracts on explorer',
    'E2E smoke tests (15 verification steps)',
    'Record deployment addresses and tx hashes',
  ],
  'TASK-MAINNET-010': [
    'Pre-deployment checklist',
    'Deploy STARX token',
    'Deploy StarXP token',
    'Deploy RevenuePool + NativeSinks',
    'Deploy DynamicSplitter',
    'Deploy MembershipSystemV3 (UUPS proxy)',
    'Deploy StarCard (DLT UUPS proxy)',
    'Deploy SAFTContract (UUPS proxy)',
    'Deploy StarIGT',
    'Deploy StarXM',
    'Deploy MembershipSaleV2',
    'Deploy RewardDistributor',
    'Deploy Bridge contracts',
    'Configure roles and permissions',
    'Deploy Compliance layer (ComplianceRegistry, AuditTrail)',
    'Treasury funding + PancakeSwap liquidity',
    'Verify all on BSCScan',
    'E2E smoke tests (15 steps)',
  ],
};

/** Post-launch operations from rollout-operations.md (Aug 18–25 buffer week). */
const OPERATIONS_TASKS = [
  {
    id: 'OPS-VENUE-001',
    title: 'Venue Onboarding Support',
    workstream: 'operations',
    agent: 'developer',
    start: '2026-08-18',
    end: '2026-08-25',
    deliverables:
      'Dedicated integration support channel, onboarding kit documentation, integration testing with each venue (<1 week sign-up to live)',
    risk: 'Medium',
  },
  {
    id: 'OPS-USER-001',
    title: 'User Support',
    workstream: 'operations',
    agent: 'product_manager',
    start: '2026-08-18',
    end: '2026-08-25',
    deliverables:
      'StarWALLET FAQ page, in-app support via TokiDAPP, email support queue, known issues list',
    risk: 'Low',
  },
  {
    id: 'OPS-MON-001',
    title: 'Monitoring',
    workstream: 'operations',
    agent: 'tech_lead',
    start: '2026-08-18',
    end: '2026-08-25',
    deliverables:
      'Transaction volume dashboard, error rate tracking, bridge operation monitoring, treasury reserve notifications',
    risk: 'High',
  },
  {
    id: 'OPS-CONT-001',
    title: 'Contingency',
    workstream: 'operations',
    agent: 'tech_lead',
    start: '2026-08-18',
    end: '2026-08-25',
    deliverables:
      'Rollback plan for critical contract issues, pause bridge if validator set compromised, emergency admin actions documented',
    risk: 'Critical',
  },
];

/** Governance waiting period from gantt Track B (B2). */
const GOVERNANCE_WAIT_TASK = {
  id: 'TASK-GOV-WAIT-001',
  title: 'Awaiting StarCHAIN Governance (operator processes)',
  workstream: 'governance',
  agent: 'product_manager',
  start: '2026-07-02',
  end: '2026-08-24',
  deliverables:
    '14-day governance approval window for 6 proposals — humans process, no AI agents (Gantt B2, H+2 → H+336)',
  risk: 'High',
  track: 'B',
  ganttPhase: 'B2 AWAITING GOVERNANCE',
};

const FIXED_IDS = {
  project: '550e8400-e29b-41d4-a716-446655440001',
  repo: '550e8400-e29b-41d4-a716-446655440002',
  projectRepo: '550e8400-e29b-41d4-a716-446655440003',
};

const DEFAULT_CONTRACTS_PATH =
  process.env.STARWORLD_CONTRACTS_PATH || '/Users/alexshapiro/contracts';

function buildTaskDescription(task) {
  const lines = [
    `**Program:** ${PROGRAM.name}`,
    `**SCR:** ${PROGRAM.scr}`,
    `**Task ID:** ${task.id}`,
    `**Workstream:** ${task.workstream}`,
    `**Assigned Agent:** ${task.agent}`,
  ];

  if (task.start && task.end) {
    lines.push(`**Schedule:** ${task.start} → ${task.end}`);
  }
  if (task.deps?.length) {
    lines.push(`**Dependencies:** ${task.deps.join(', ')}`);
  }
  if (task.deliverables) {
    lines.push(`**Deliverables:** ${task.deliverables}`);
  }
  if (task.ac) {
    lines.push(`**AC Coverage:** ${task.ac}`);
  }
  if (task.risk) {
    lines.push(`**Risk Level:** ${task.risk}`);
  }
  if (task.gate) {
    const gate = STAGE_GATES.find((g) => g.id === task.gate);
    lines.push(
      `**Stage Gate:** ${task.gate}${gate ? ` — ${gate.name} (deadline ${gate.deadline})` : ''}`
    );
  }
  if (task.track) {
    lines.push(`**Gantt Track:** ${task.track}`);
  }
  if (task.ganttPhase) {
    lines.push(`**Gantt Phase:** ${task.ganttPhase}`);
  }
  if (task.parentId) {
    lines.push(`**Parent Task:** ${task.parentId}`);
  }

  return lines.join('\n');
}

function resolveInitialStatus(task) {
  if (task.id === 'TASK-MAINNET-001') {
    return 'inprogress';
  }
  return 'todo';
}

function flattenTasks() {
  const tasks = [];

  for (const main of MAIN_TASKS) {
    tasks.push({
      ...main,
      status: resolveInitialStatus(main),
      description: buildTaskDescription(main),
    });

    const subs = SUBTASKS[main.id] || [];
    subs.forEach((title, index) => {
      const subId = `${main.id}.${index + 1}`;
      tasks.push({
        id: subId,
        parentId: main.id,
        title: `${main.id.split('-').pop()} — ${title}`,
        workstream: main.workstream,
        agent: main.agent,
        start: main.start,
        end: main.end,
        deps: main.deps,
        ac: main.ac,
        risk: main.risk,
        track: main.track,
        status: 'todo',
        description: buildTaskDescription({
          id: subId,
          parentId: main.id,
          title,
          workstream: main.workstream,
          agent: main.agent,
          start: main.start,
          end: main.end,
          deps: main.deps,
          ac: main.ac,
          risk: main.risk,
          track: main.track,
          deliverables: title,
        }),
      });
    });
  }

  tasks.push({
    ...GOVERNANCE_WAIT_TASK,
    status: 'todo',
    description: buildTaskDescription(GOVERNANCE_WAIT_TASK),
  });

  for (const ops of OPERATIONS_TASKS) {
    tasks.push({
      ...ops,
      status: 'todo',
      description: buildTaskDescription(ops),
    });
  }

  return tasks;
}

function workstreamTags() {
  return WORKSTREAMS.map((ws) => ({
    tag_name: ws,
    content: `StarWORLD rollout workstream: ${ws.replace(/_/g, ' ')}`,
  }));
}

module.exports = {
  PROGRAM,
  STAGE_GATES,
  FIXED_IDS,
  DEFAULT_CONTRACTS_PATH,
  flattenTasks,
  workstreamTags,
};
