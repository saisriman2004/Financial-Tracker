// Rule-based fallback categorizer, used when AI is disabled or fails.
import { TxnType } from '../statements/types';

const EXPENSE_RULES: [RegExp, string][] = [
  [/netflix|spotify|hulu|disney\+?|prime video|youtube premium|apple\.com\/bill|icloud|adobe|openai|chatgpt|github|notion|dropbox|hbo|max\.com|audible|patreon/i, 'Subscriptions'],
  [/whole foods|trader joe|safeway|kroger|walmart grocery|costco|aldi|lidl|publix|wegmans|instacart|big ?basket|blinkit|zepto|grocer|supermarket|tesco|sainsbury/i, 'Groceries'],
  [/uber eats|doordash|grubhub|swiggy|zomato|deliveroo|starbucks|dunkin|mcdonald|chipotle|subway|domino|pizza|burger|cafe|coffee|restaurant|bistro|kitchen|taco|sushi|bar & grill/i, 'Food'],
  [/uber|lyft|\bola\b|rapido|metro|transit|\bmta\b|parking|\btolls?\b|\bshell\b|chevron|exxon|\bbp\b|fuel|gas station|petrol|indian oil|hpcl|bpcl/i, 'Transport'],
  [/\brent\b|mortgage|landlord|apartment|property mgmt|housing/i, 'Rent'],
  [/electric|power|water|utility|comcast|xfinity|verizon|at&t|t-mobile|airtel|jio|vodafone|internet|broadband|pg&e|con ed/i, 'Utilities'],
  [/insurance|geico|state farm|allstate|progressive|\blic\b|policy premium/i, 'Insurance'],
  [/pharmacy|\bcvs\b|walgreens|rite aid|apollo|clinic|hospital|dental|doctor|medical|\bgym\b|fitness|planet fitness|cult\.?fit/i, 'Health'],
  [/airline|airways|delta|united|american air|southwest|indigo|air india|expedia|booking\.com|airbnb|hotel|marriott|hilton|hertz|avis|makemytrip/i, 'Travel'],
  [/tuition|university|college|school|coursera|udemy|edx|textbook|chegg/i, 'School'],
  [/movie|cinema|\bamc\b|regal|\bpvr\b|ticketmaster|steam|playstation|xbox|nintendo|concert|bowling/i, 'Entertainment'],
  [/\bfees?\b|interest charge|finance charge|late charge|overdraft|\batm\b/i, 'Fees'],
  [/transfer|zelle|venmo|paypal|cash app|\bupi\b|\bneft\b|\bimps\b|payment thank you|autopay|credit card payment/i, 'Transfers'],
  [/amazon|amzn|target|best buy|ebay|etsy|flipkart|myntra|ikea|home depot|lowe'?s|walmart|nike|zara|h&m|apple store/i, 'Shopping'],
];

const INCOME_RULES: [RegExp, string][] = [
  [/payroll|salary|direct dep|wages|paycheck/i, 'Salary'],
  [/refund|reversal|cashback|return credit/i, 'Refund'],
  [/dividend|interest paid|interest earned|int\.? credit/i, 'Investments'],
  [/upwork|fiverr|invoice|freelance|consulting/i, 'Freelance'],
  [/transfer|zelle|venmo|paypal|\bupi\b|\bneft\b|\bimps\b|payment thank you|payment received/i, 'Transfers'],
];

export const categorizeByKeywords = (description: string, type: TxnType): string => {
  const rules = type === 'INCOME' ? INCOME_RULES : EXPENSE_RULES;
  return rules.find(([pattern]) => pattern.test(description))?.[1] ?? 'Other';
};
