import { ApiError, SessionEndedError, toApiError } from './errors';
import { OPS } from './ops';

/**
 * Vendor session (D-79): auth-service keeps the refresh token in an HttpOnly cookie of
 * /v1/auth/auth/vendor/session (allowed only from VENDOR_PORTAL_ORIGIN with the x-farmx-vendor
 * header). The access token lives in memory only, never in browser storage; a reload gets a new one
 * from the cookie.
 *
 * Rotation kills the previous tokens at once, and re-using an old refresh token revokes the whole
 * session family. So tabs must never rotate at the same time and must share the result: Web Locks
 * serialize the refresh, BroadcastChannel shares the access token, and a generation counter in
 * localStorage (a number, not a secret) tells a waiting tab that another tab has already rotated.
 */
export interface SessionUser {
  id: string;
  fullName: string;
  userType: string;
  roles: string[];
  mustChangePassword: boolean;
}

/** Session answer of auth-service (sign-in, MFA, refresh): the refresh token stays in the cookie. */
export interface SessionTokens {
  accessToken: string;
  /** Seconds. */
  expiresIn: number;
  user?: SessionUser;
}

/** Header the vendor session routes require (with the Origin allowlist): a cross-site form cannot send it. */
export const VENDOR_WEB_HEADER = 'x-farmx-vendor';

interface TokenState {
  token: string;
  /** Epoch ms. */
  expiresAt: number;
  user: SessionUser | null;
  gen: number;
}

export type Message =
  | ({ t: 'token' } & TokenState)
  | { t: 'ask' }
  | { t: 'end'; reason: string | null };

export interface SessionDeps {
  fetch: typeof fetch;
  /** Runs `work` while holding the cross-tab lock. */
  lock: <T>(name: string, work: () => Promise<T>) => Promise<T>;
  channel: {
    post: (m: Message) => void;
    listen: (handler: (m: Message) => void) => void;
  };
  readGen: () => number;
  writeGen: (gen: number) => void;
  now: () => number;
  wait: (ms: number) => Promise<void>;
  baseUrl: string;
}

export type SessionEvent =
  | { type: 'changed'; user: SessionUser | null }
  | { type: 'ended'; reason: string | null };

const LOCK = 'farmx-vendor-refresh';
export const REFRESH_PATH = OPS.postAuthTokenRefresh.live.path;

export function createSession(deps: SessionDeps) {
  let state: TokenState | null = null;
  let inFlight: Promise<string> | null = null;
  const listeners = new Set<(e: SessionEvent) => void>();
  const emit = (e: SessionEvent) => {
    for (const l of listeners) l(e);
  };

  const adopt = (next: TokenState) => {
    state = next;
    emit({ type: 'changed', user: next.user });
  };
  const clear = (reason: string | null) => {
    const had = state !== null;
    state = null;
    if (had || reason !== null) emit({ type: 'ended', reason });
  };

  deps.channel.listen((m) => {
    if (m.t === 'token') {
      if (state === null || m.gen > state.gen)
        adopt({
          token: m.token,
          expiresAt: m.expiresAt,
          user: m.user,
          gen: m.gen,
        });
    } else if (m.t === 'ask') {
      if (state !== null) deps.channel.post({ t: 'token', ...state });
    } else clear(m.reason);
  });

  /** New tokens from the server: bump the generation and share them with the other tabs. */
  const publish = (tokens: SessionTokens) => {
    const gen = Math.max(deps.readGen(), state?.gen ?? 0) + 1;
    deps.writeGen(gen);
    const next: TokenState = {
      token: tokens.accessToken,
      expiresAt: deps.now() + tokens.expiresIn * 1000,
      user: tokens.user ?? state?.user ?? null,
      gen,
    };
    adopt(next);
    deps.channel.post({ t: 'token', ...next });
    return next.token;
  };

  /** Waits up to `ms` for another tab to share a token different from `used`. */
  const askTabs = async (used: string | null, ms: number) => {
    deps.channel.post({ t: 'ask' });
    for (let waited = 0; waited < ms; waited += 25) {
      await deps.wait(25);
      if (state !== null && state.token !== used) return state.token;
    }
    return null;
  };

  const endEverywhere = (reason: string | null) => {
    deps.channel.post({ t: 'end', reason });
    clear(reason);
  };

  const rotate = async (): Promise<string> => {
    // null = page load with no open tab: the cookie (if any) is the only session.
    const before = state;
    let res: Response;
    try {
      res = await deps.fetch(`${deps.baseUrl}${REFRESH_PATH}`, {
        method: 'POST',
        headers: { Accept: 'application/json', [VENDOR_WEB_HEADER]: '1' },
        credentials: 'same-origin',
      });
    } catch {
      // No answer: the session may still be alive, so this is not a sign-out.
      throw new ApiError({ status: 0, code: 'NETWORK', message: 'Cannot reach the server' });
    }
    if (res.status === 401 || res.status === 403) {
      // Without Web Locks another tab may have rotated first: take its tokens instead of signing out.
      const now = state as TokenState | null;
      if (now !== null && now.token !== before?.token) return now.token;
      if (deps.readGen() > (before?.gen ?? 0)) {
        const shared = await askTabs(before?.token ?? null, 800);
        if (shared !== null) return shared;
      }
      const error = new SessionEndedError();
      // No session here: nothing to end in the other tabs (their own refresh decides).
      if (before === null) throw error;
      endEverywhere(error.message);
      throw error;
    }
    if (!res.ok) throw await toApiError(res, false);
    const body = (await res.json()) as { data: SessionTokens };
    return publish(body.data);
  };

  const refreshLocked = (used: string | null) =>
    deps.lock(LOCK, async () => {
      // While this tab waited for the lock, another tab (or request) may have refreshed.
      if (state !== null && state.token !== used) return state.token;
      if (deps.readGen() > (state?.gen ?? 0)) {
        const shared = await askTabs(used, 800);
        if (shared !== null) return shared;
      }
      return rotate();
    });

  return {
    get token() {
      return state?.token ?? null;
    },
    get user() {
      return state?.user ?? null;
    },
    subscribe(l: (e: SessionEvent) => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    /** After sign-in, the MFA step or the first TOTP confirm. */
    start: (tokens: SessionTokens) => publish(tokens),
    /**
     * A valid access token after `used` was refused. Many callers share one refresh; tabs take
     * turns. Throws SessionEndedError when the session is over, ApiError(0) when offline.
     */
    refresh(used: string | null): Promise<string> {
      if (state !== null && state.token !== used) return Promise.resolve(state.token);
      inFlight ??= refreshLocked(used).finally(() => {
        inFlight = null;
      });
      return inFlight;
    },
    /** Page load: take the session of another open tab, else the cookie's. null = signed out. */
    async restore(): Promise<SessionUser | null> {
      if (state !== null) return state.user;
      await askTabs(null, 250);
      if ((state as TokenState | null) !== null) return (state as TokenState | null)?.user ?? null;
      try {
        await refreshLocked(null);
      } catch {
        // No cookie, an ended session or no server: the sign-in page shows any real problem.
        return null;
      }
      return (state as TokenState | null)?.user ?? null;
    },
    /** Sign-out in this and every other tab (the server call is made by the caller). */
    end: (reason: string | null = null) => endEverywhere(reason),
  };
}

export type Session = ReturnType<typeof createSession>;

// ── Browser wiring ──
const GEN_KEY = 'farmx.vendor.session.gen';

function browserDeps(): SessionDeps {
  const channel =
    typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('farmx-vendor-auth');
  return {
    fetch: (...args) => fetch(...args),
    lock: async (name, work) => {
      // Web Locks need HTTPS or localhost; without them only this tab is serialized.
      if (typeof navigator === 'undefined' || navigator.locks === undefined) return work();
      return navigator.locks.request(name, work) as Promise<Awaited<ReturnType<typeof work>>>;
    },
    channel: {
      post: (m) => channel?.postMessage(m),
      listen: (handler) => {
        if (channel !== null) channel.onmessage = (e: MessageEvent<Message>) => handler(e.data);
      },
    },
    readGen: () => {
      try {
        return Number(localStorage.getItem(GEN_KEY) ?? 0) || 0;
      } catch {
        return 0;
      }
    },
    writeGen: (gen) => {
      try {
        localStorage.setItem(GEN_KEY, String(gen));
      } catch {
        /* storage blocked: the lock still serializes refreshes */
      }
    },
    now: () => Date.now(),
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    baseUrl: API_BASE,
  };
}

/**
 * Always the portal's own origin (the backend has no CORS). Which backend answers is chosen by the
 * proxy: VITE_API_BASE_URL in dev (vite.config.ts); production needs the same /v1 proxy.
 */
export const API_BASE = '';
export const session = createSession(browserDeps());
