// Where API requests get their bearer token from. With Clerk, a fresh
// short-lived session token is fetched per request; the demo account (and
// every account when Clerk is not configured) uses our own stored token.
type TokenGetter = () => Promise<string | null>;

let clerkTokenGetter: TokenGetter | null = null;

export const setClerkTokenGetter = (getter: TokenGetter | null) => {
  clerkTokenGetter = getter;
};

export const getStoredUserToken = (): string | null => {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    const user = JSON.parse(raw);
    return typeof user?.token === 'string' && user.token ? user.token : null;
  } catch {
    localStorage.removeItem('user');
    return null;
  }
};

export const getAuthToken = async (): Promise<string | null> => {
  if (clerkTokenGetter) {
    const token = await clerkTokenGetter();
    if (token) return token;
  }
  return getStoredUserToken();
};
