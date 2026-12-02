/**
 * When the app may restart into a downloaded content update (2026-12-02). expo-updates switches to
 * a downloaded update only at the next cold start, and phones rarely cold-start an app: a pupil who
 * installed 1.0.1 reported a task from the build's own content of 26. 10. five weeks and many
 * updates later. So when the app comes back to the foreground after a while, with an update
 * downloaded and no drill or mock test open, it restarts into the update (about a second on the
 * paper-coloured reload screen). Plain logic without React Native, so that it can be tested.
 */

/** Routes with a drill or a mock test – open, finished or with its results: never restarted. */
export const BUSY_ROUTES: readonly string[] = ['drill', 'mock'];

/** How long the app must have been in the background: not after a quick look at the calculator. */
export const MIN_AWAY_MS = 60 * 1000;

/** Whether to restart into a downloaded update now that the app is back in the foreground. */
export function shouldApplyUpdate(pending: boolean, awayMs: number, routes: readonly string[]): boolean {
  return pending && awayMs >= MIN_AWAY_MS && !routes.some((r) => BUSY_ROUTES.includes(r));
}

interface NavState {
  routes?: readonly { name: string; state?: NavState }[];
}

/** Names of all routes in a navigation state, nested ones included (a drill under the root stack). */
export function routeNames(state: NavState | undefined | null): string[] {
  return (state?.routes ?? []).flatMap((r) => [r.name, ...routeNames(r.state)]);
}
