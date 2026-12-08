/**
 * @file Pure generator functions that build customer, transaction and application rows from a seeded Random.
 */

import {
  APPLICATION_CHANNELS,
  APPLICATION_STATUSES,
  BRANCHES,
  CUSTOMER_SEGMENTS,
  DATE_RANGE,
  FIRST_NAMES,
  KYC_STATUSES,
  LAST_NAMES,
  MONTHLY_ACTIVITY_WEIGHT,
  PRODUCTS,
  SEED_COUNTS,
  TXN_CHANNELS,
  TXN_STATUSES,
  TXN_TYPES,
} from './data/seed.constants.js';
import { addDays, daysBetween, monthOf } from './lib/dates.js';
import type { Random } from './lib/random.js';

export type BranchRow = (typeof BRANCHES)[number];

export type CustomerRow = {
  id: string;
  fullName: string;
  age: number;
  city: string;
  segment: string;
  kycStatus: string;
  branchId: string;
  joinedOn: string;
};

export type TransactionRow = {
  id: string;
  customerId: string;
  branchId: string;
  txnDate: string;
  txnType: string;
  channel: string;
  amount: number;
  status: string;
};

export type ApplicationRow = {
  id: string;
  customerId: string;
  branchId: string;
  product: string;
  requestedAmount: number;
  status: string;
  riskScore: number;
  channel: string;
  submittedOn: string;
  decidedOn: string | null;
};

/** Builds prefixed, zero-padded ids such as CU0001. */
const padId = (prefix: string, n: number, width: number) =>
  `${prefix}${String(n).padStart(width, '0')}`;

const rangeDays = daysBetween(DATE_RANGE.start, DATE_RANGE.end);

/** Picks a date in the window, biased by MONTHLY_ACTIVITY_WEIGHT (rejection sampling). */
const seasonalDate = (random: Random): string => {
  const maxWeight = Math.max(...Object.values(MONTHLY_ACTIVITY_WEIGHT));
  for (;;) {
    const date = addDays(DATE_RANGE.start, random.int(0, rangeDays));
    if (random.next() * maxWeight <= (MONTHLY_ACTIVITY_WEIGHT[monthOf(date)] ?? 1)) return date;
  }
};

/** Generates customers, each attached to a random home branch. */
export const generateCustomers = (random: Random): CustomerRow[] =>
  Array.from({ length: SEED_COUNTS.customers }, (_, index) => {
    const branch = random.pick(BRANCHES);
    return {
      id: padId('CU', index + 1, 4),
      fullName: `${random.pick(FIRST_NAMES)} ${random.pick(LAST_NAMES)}`,
      age: random.int(21, 72),
      city: branch.city,
      segment: random.weighted(CUSTOMER_SEGMENTS).value,
      kycStatus: random.weighted(KYC_STATUSES).value,
      branchId: branch.id,
      joinedOn: addDays('2016-01-01', random.int(0, daysBetween('2016-01-01', DATE_RANGE.start))),
    };
  });

/** Generates transactions with channel-specific amounts, sorted by date. */
export const generateTransactions = (
  random: Random,
  customers: readonly CustomerRow[],
): TransactionRow[] =>
  Array.from({ length: SEED_COUNTS.transactions }, (_, index) => {
    const customer = random.pick(customers);
    const channel = random.weighted(TXN_CHANNELS);
    const premiumBoost = customer.segment === 'Retail' ? 1 : 1.8;
    return {
      id: padId('TX', index + 1, 6),
      customerId: customer.id,
      branchId: customer.branchId,
      txnDate: seasonalDate(random),
      txnType: random.weighted(TXN_TYPES).value,
      channel: channel.value,
      amount: Math.round(random.skewedAmount(channel.min, channel.max) * premiumBoost * 100) / 100,
      status: random.weighted(TXN_STATUSES).value,
    };
  }).sort((a, b) => a.txnDate.localeCompare(b.txnDate));

/** Generates onboarding applications; risk score correlates with the outcome. */
export const generateApplications = (
  random: Random,
  customers: readonly CustomerRow[],
): ApplicationRow[] =>
  Array.from({ length: SEED_COUNTS.applications }, (_, index) => {
    const customer = random.pick(customers);
    const product = random.weighted(PRODUCTS);
    const status = random.weighted(APPLICATION_STATUSES).value;
    const submittedOn = seasonalDate(random);
    const isDecided = status === 'APPROVED' || status === 'REJECTED';
    const riskBase = status === 'REJECTED' ? 55 : status === 'APPROVED' ? 20 : 35;
    return {
      id: padId('AP', index + 1, 5),
      customerId: customer.id,
      branchId: customer.branchId,
      product: product.value,
      requestedAmount: product.max === 0 ? 0 : Math.round(random.skewedAmount(product.min, product.max)),
      status,
      riskScore: Math.min(100, riskBase + random.int(0, 40)),
      channel: random.weighted(APPLICATION_CHANNELS).value,
      submittedOn,
      decidedOn: isDecided ? addDays(submittedOn, random.int(1, 21)) : null,
    };
  });
