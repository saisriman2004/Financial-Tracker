// Transaction dates and goal deadlines are calendar days stored as UTC midnight.
// Show them in UTC so "Dec 1" never turns into "Nov 30" west of Greenwich.
export const formatDate = (dateString: string): string =>
  new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

/** For real moments in time (e.g. when an import happened): shown in local time. */
export const formatTimestamp = (dateString: string): string =>
  new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

const pad = (n: number) => String(n).padStart(2, '0');

/** Today's date on the user's own clock, as YYYY-MM-DD (for date inputs). */
export const todayISO = (now = new Date()) =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

/** The user's current month on their own clock, as YYYY-MM. */
export const currentMonthKey = (now = new Date()) => todayISO(now).slice(0, 7);

/** YYYY-MM-DD of a stored calendar date (for date inputs). */
export const toDateInput = (dateString: string) => new Date(dateString).toISOString().slice(0, 10);

/** YYYY-MM of a stored calendar date. */
export const monthKeyOf = (dateString: string) => new Date(dateString).toISOString().slice(0, 7);
