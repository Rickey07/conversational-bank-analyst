/**
 * Creates (or recreates) the SQLite database and fills it with deterministic sample data.
 * This is the ONLY place that writes to the database; the API opens it read-only.
 *
 * Usage: npm run seed   (honours DATABASE_PATH from the root .env)
 */
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';
import { config as loadEnv } from 'dotenv';
import { BRANCHES, RANDOM_SEED } from './data/seed.constants.js';
import { generateApplications, generateCustomers, generateTransactions } from './generators.js';
import { REPO_ROOT, SCHEMA_PATH, resolveFromRoot } from './lib/paths.js';
import { createRandom } from './lib/random.js';

loadEnv({ path: `${REPO_ROOT}/.env`, quiet: true });

const dbPath = resolveFromRoot(process.env.DATABASE_PATH ?? 'database/bank.sqlite');

const run = () => {
  mkdirSync(dirname(dbPath), { recursive: true });
  if (existsSync(dbPath)) rmSync(dbPath);

  const db = new Database(dbPath);
  db.pragma('journal_mode = DELETE');
  db.exec(readFileSync(SCHEMA_PATH, 'utf8'));

  const random = createRandom(RANDOM_SEED);
  const customers = generateCustomers(random);
  const transactions = generateTransactions(random, customers);
  const applications = generateApplications(random, customers);

  const insertBranch = db.prepare(
    'INSERT INTO branches (id, name, city, state, region, opened_on) VALUES (@id, @name, @city, @state, @region, @openedOn)',
  );
  const insertCustomer = db.prepare(
    `INSERT INTO customers (id, full_name, age, city, segment, kyc_status, branch_id, joined_on)
     VALUES (@id, @fullName, @age, @city, @segment, @kycStatus, @branchId, @joinedOn)`,
  );
  const insertTransaction = db.prepare(
    `INSERT INTO transactions (id, customer_id, branch_id, txn_date, txn_type, channel, amount, status)
     VALUES (@id, @customerId, @branchId, @txnDate, @txnType, @channel, @amount, @status)`,
  );
  const insertApplication = db.prepare(
    `INSERT INTO applications (id, customer_id, branch_id, product, requested_amount, status, risk_score, channel, submitted_on, decided_on)
     VALUES (@id, @customerId, @branchId, @product, @requestedAmount, @status, @riskScore, @channel, @submittedOn, @decidedOn)`,
  );

  db.transaction(() => {
    BRANCHES.forEach((row) => insertBranch.run(row));
    customers.forEach((row) => insertCustomer.run(row));
    transactions.forEach((row) => insertTransaction.run(row));
    applications.forEach((row) => insertApplication.run(row));
  })();

  const counts = ['branches', 'customers', 'transactions', 'applications'].map((table) => ({
    table,
    rows: (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n,
  }));
  db.close();

  console.log(`Seeded ${dbPath}`);
  console.table(counts);
};

try {
  run();
} catch (error) {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
}
