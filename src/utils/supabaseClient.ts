import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

type Waiter = () => void;

const localLockState = new Map<string, { locked: boolean; queue: Waiter[] }>();

const localProcessLock = async <R>(
  name: string,
  _acquireTimeout: number,
  fn: () => Promise<R>
): Promise<R> => {
  let state = localLockState.get(name);
  if (!state) {
    state = { locked: false, queue: [] };
    localLockState.set(name, state);
  }

  await new Promise<void>((resolve) => {
    if (!state!.locked) {
      state!.locked = true;
      resolve();
      return;
    }

    state!.queue.push(resolve);
  });

  try {
    return await fn();
  } finally {
    const next = state.queue.shift();
    if (next) {
      next();
    } else {
      state.locked = false;
    }
  }
};

// Defer configuration errors until a Supabase feature is used, so the rest of
// the site can still render when local environment variables are missing.
export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { lock: localProcessLock },
    })
  : new Proxy({} as ReturnType<typeof createClient>, {
      get() {
        throw new Error(
          'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.'
        );
      },
    });
