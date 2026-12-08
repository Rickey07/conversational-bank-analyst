-- Conversational Bank Analyst: SQLite schema
-- Four logically distinct datasets: branches, customers, transactions, applications.

PRAGMA foreign_keys = ON;

CREATE TABLE branches (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  city        TEXT NOT NULL,
  state       TEXT NOT NULL,
  region      TEXT NOT NULL CHECK (region IN ('North', 'South', 'East', 'West')),
  opened_on   TEXT NOT NULL
);

CREATE TABLE customers (
  id          TEXT PRIMARY KEY,
  full_name   TEXT NOT NULL,
  age         INTEGER NOT NULL CHECK (age BETWEEN 18 AND 100),
  city        TEXT NOT NULL,
  segment     TEXT NOT NULL CHECK (segment IN ('Retail', 'Premium', 'SME')),
  kyc_status  TEXT NOT NULL CHECK (kyc_status IN ('Verified', 'Pending', 'Rejected')),
  branch_id   TEXT NOT NULL REFERENCES branches (id),
  joined_on   TEXT NOT NULL
);

CREATE TABLE transactions (
  id           TEXT PRIMARY KEY,
  customer_id  TEXT NOT NULL REFERENCES customers (id),
  branch_id    TEXT NOT NULL REFERENCES branches (id),
  txn_date     TEXT NOT NULL,
  txn_type     TEXT NOT NULL CHECK (txn_type IN ('CREDIT', 'DEBIT')),
  channel      TEXT NOT NULL CHECK (channel IN ('UPI', 'NEFT', 'IMPS', 'ATM', 'POS', 'BRANCH')),
  amount       REAL NOT NULL CHECK (amount > 0),
  status       TEXT NOT NULL CHECK (status IN ('SUCCESS', 'FAILED', 'PENDING'))
);

CREATE TABLE applications (
  id                TEXT PRIMARY KEY,
  customer_id       TEXT NOT NULL REFERENCES customers (id),
  branch_id         TEXT NOT NULL REFERENCES branches (id),
  product           TEXT NOT NULL CHECK (product IN ('Savings Account', 'Personal Loan', 'Home Loan', 'Credit Card', 'Fixed Deposit')),
  requested_amount  REAL NOT NULL CHECK (requested_amount >= 0),
  status            TEXT NOT NULL CHECK (status IN ('SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED')),
  risk_score        INTEGER NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  channel           TEXT NOT NULL CHECK (channel IN ('Online', 'Branch', 'Mobile')),
  submitted_on      TEXT NOT NULL,
  decided_on        TEXT
);

CREATE INDEX idx_customers_branch ON customers (branch_id);
CREATE INDEX idx_transactions_customer ON transactions (customer_id);
CREATE INDEX idx_transactions_branch ON transactions (branch_id);
CREATE INDEX idx_transactions_date ON transactions (txn_date);
CREATE INDEX idx_applications_branch ON applications (branch_id);
CREATE INDEX idx_applications_status ON applications (status);
