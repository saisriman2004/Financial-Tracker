// Shared category vocabulary. The descriptions are fed to the AI so it
// categorizes consistently; users can still invent their own categories,
// which are picked up from their history and treated as first-class.
export const EXPENSE_CATEGORIES: Record<string, string> = {
  Food: 'Restaurants, takeout, coffee shops, food delivery',
  Groceries: 'Supermarkets and grocery stores',
  Transport: 'Fuel, rideshare, public transit, parking, tolls',
  Rent: 'Rent, mortgage, housing payments',
  Utilities: 'Electricity, water, gas, internet, phone bills',
  Subscriptions: 'Recurring digital services: streaming, software, memberships',
  Shopping: 'Retail, e-commerce, clothing, electronics, household goods',
  Entertainment: 'Movies, events, games, hobbies, bars',
  Health: 'Pharmacy, doctors, dental, gym, fitness',
  Insurance: 'Health, auto, home, life insurance premiums',
  Travel: 'Flights, hotels, car rental, travel bookings',
  School: 'Tuition, courses, books, education fees',
  Fees: 'Bank fees, interest charges, late fees, ATM fees',
  Transfers: 'Transfers between own accounts, credit card payments, P2P transfers',
  Other: 'Anything that does not fit another category',
};

export const INCOME_CATEGORIES: Record<string, string> = {
  Salary: 'Payroll and wages',
  Freelance: 'Contract or side-gig income',
  Refund: 'Refunds, reversals, cashback',
  Gift: 'Gifts received',
  Investments: 'Dividends, interest earned, capital returns',
  Transfers: 'Money moved in from own accounts or P2P',
  Other: 'Other income',
};

export const DEFAULT_CATEGORIES = Array.from(
  new Set([...Object.keys(EXPENSE_CATEGORIES), ...Object.keys(INCOME_CATEGORIES)]),
);

/** Moving money between your own accounts is neither income nor spending. */
export const EXCLUDED_FROM_TOTALS = new Set(['Transfers']);

export const countsTowardTotals = (t: { category: string }) => !EXCLUDED_FROM_TOTALS.has(t.category);

/** Prisma filter for transactions that count toward income and spending totals. */
export const countedTransactionsWhere = { category: { notIn: [...EXCLUDED_FROM_TOTALS] } };
