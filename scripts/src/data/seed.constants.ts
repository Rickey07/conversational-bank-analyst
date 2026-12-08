/**
 * @file Seed constants: row counts, date window, reference values and weighted distributions used to generate sample bank data.
 */

/** Fixed seed so every run produces identical data. */
export const RANDOM_SEED = 20261209;

export const SEED_COUNTS = {
  customers: 150,
  transactions: 1500,
  applications: 300,
} as const;

/** Data window: 12 full months ending Nov 2026. */
export const DATE_RANGE = {
  start: '2025-12-01',
  end: '2026-11-30',
} as const;

export const BRANCHES = [
  { id: 'BR001', name: 'Mumbai Fort', city: 'Mumbai', state: 'Maharashtra', region: 'West', openedOn: '2008-04-01' },
  { id: 'BR002', name: 'Pune Camp', city: 'Pune', state: 'Maharashtra', region: 'West', openedOn: '2012-07-15' },
  { id: 'BR003', name: 'Ahmedabad CG Road', city: 'Ahmedabad', state: 'Gujarat', region: 'West', openedOn: '2015-01-10' },
  { id: 'BR004', name: 'Delhi Connaught Place', city: 'New Delhi', state: 'Delhi', region: 'North', openedOn: '2006-11-20' },
  { id: 'BR005', name: 'Jaipur MI Road', city: 'Jaipur', state: 'Rajasthan', region: 'North', openedOn: '2017-03-05' },
  { id: 'BR006', name: 'Bengaluru MG Road', city: 'Bengaluru', state: 'Karnataka', region: 'South', openedOn: '2010-09-12' },
  { id: 'BR007', name: 'Chennai T Nagar', city: 'Chennai', state: 'Tamil Nadu', region: 'South', openedOn: '2011-06-30' },
  { id: 'BR008', name: 'Kolkata Park Street', city: 'Kolkata', state: 'West Bengal', region: 'East', openedOn: '2013-02-18' },
] as const;

export const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Krishna', 'Ishaan', 'Rohan',
  'Ananya', 'Diya', 'Saanvi', 'Aadhya', 'Kavya', 'Isha', 'Meera', 'Priya', 'Neha', 'Riya',
  'Farhan', 'Zoya', 'Kabir', 'Tara', 'Dev', 'Nisha', 'Karan', 'Pooja', 'Manish', 'Lakshmi',
] as const;

export const LAST_NAMES = [
  'Sharma', 'Verma', 'Iyer', 'Reddy', 'Nair', 'Patel', 'Shah', 'Mehta', 'Gupta', 'Singh',
  'Kapoor', 'Das', 'Banerjee', 'Menon', 'Joshi', 'Kulkarni', 'Rao', 'Khan', 'Chopra', 'Pillai',
] as const;

export const CUSTOMER_SEGMENTS = [
  { value: 'Retail', weight: 70 },
  { value: 'Premium', weight: 20 },
  { value: 'SME', weight: 10 },
] as const;

export const KYC_STATUSES = [
  { value: 'Verified', weight: 82 },
  { value: 'Pending', weight: 13 },
  { value: 'Rejected', weight: 5 },
] as const;

export const TXN_TYPES = [
  { value: 'CREDIT', weight: 45 },
  { value: 'DEBIT', weight: 55 },
] as const;

/** Amount ranges (INR) per channel keep the data believable. */
export const TXN_CHANNELS = [
  { value: 'UPI', weight: 45, min: 50, max: 25_000 },
  { value: 'IMPS', weight: 15, min: 1_000, max: 200_000 },
  { value: 'NEFT', weight: 12, min: 5_000, max: 500_000 },
  { value: 'POS', weight: 13, min: 200, max: 40_000 },
  { value: 'ATM', weight: 10, min: 500, max: 20_000 },
  { value: 'BRANCH', weight: 5, min: 10_000, max: 1_000_000 },
] as const;

export const TXN_STATUSES = [
  { value: 'SUCCESS', weight: 92 },
  { value: 'FAILED', weight: 5 },
  { value: 'PENDING', weight: 3 },
] as const;

export const PRODUCTS = [
  { value: 'Savings Account', weight: 30, min: 0, max: 0 },
  { value: 'Credit Card', weight: 25, min: 50_000, max: 500_000 },
  { value: 'Personal Loan', weight: 20, min: 100_000, max: 1_500_000 },
  { value: 'Home Loan', weight: 10, min: 2_000_000, max: 15_000_000 },
  { value: 'Fixed Deposit', weight: 15, min: 25_000, max: 2_000_000 },
] as const;

export const APPLICATION_STATUSES = [
  { value: 'APPROVED', weight: 50 },
  { value: 'REJECTED', weight: 18 },
  { value: 'IN_REVIEW', weight: 20 },
  { value: 'SUBMITTED', weight: 12 },
] as const;

export const APPLICATION_CHANNELS = [
  { value: 'Mobile', weight: 45 },
  { value: 'Online', weight: 35 },
  { value: 'Branch', weight: 20 },
] as const;

/** Seasonal multiplier per calendar month (1-12), so the trend line is not flat. */
export const MONTHLY_ACTIVITY_WEIGHT: Record<number, number> = {
  1: 0.9, 2: 0.85, 3: 1.1, 4: 0.95, 5: 0.9, 6: 0.95,
  7: 1.0, 8: 1.05, 9: 1.0, 10: 1.25, 11: 1.3, 12: 1.15,
};
