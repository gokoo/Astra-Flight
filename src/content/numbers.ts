// One entry per independent software project. The numbers count distinct user
// tasks in the product walkthroughs, not screenshots, tests or executions.
// Reports, alternate layouts and repeat views of the same task count only once.
const tasks = {
  systems: {
    // Profile, staffing, workload, analytics and transfer flows across 24 views.
    ihr: 16,
    'interview-agent': 4,
    score: 8,
    perf: 6,
    agent: 5,
    insight: 4,
  },
  tools: {
    tongxing: 4,
    chiproom: 4,
    vote: 4,
    meal: 4,
    sift: 4,
    radar: 3,
    kaiwu: 4,
    monthly: 3,
    decision: 2,
    infra: 4,
    ledger: 3,
    people: 1,
    excel: 2,
    daily: 5,
    headcount: 2,
    salary: 3,
    severance: 2,
    payslip: 4,
    paper: 3, // Adjust screen angle, dot size and paper colour.
  },
  games: {
    danlu: 4, gummy: 1, 'last-course': 1, 'ink-riot': 1,
    'if-that-day': 4, // Draw a birthplace, make choices, revisit a scene and replay a memory.
    jielei: 4, // Fight, choose a technique, catch lightning and take the sword trial.
  },
  apps: { solpane: 4 },
};

const projects = Object.values(tasks).flatMap((group) => Object.values(group));
export const numbers = {
  projects: projects.length,
  systems: Object.keys(tasks.systems).length,
  tools: Object.keys(tasks.tools).length,
  games: Object.keys(tasks.games).length,
  apps: Object.keys(tasks.apps).length,
  useCases: Math.floor(projects.reduce((sum, count) => sum + count, 0) / 10) * 10,
  reviews: 474,
  dossiers: 400,
  trainees: 2800,
};
