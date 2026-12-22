import Mod from "../../mods/review-badge/main.js";

/** The repeating timers do not run by themselves: a test runs them with `tick()`. */
export function fakeContext() {
  const context = /** @type {FakeContext} */ (/** @type {unknown} */ ({
    notified: 0,
    stopped: false,
    timers: [],
    notify() { context.notified++; },
    stop_propagation() { context.stopped = true; },
    running: 0,
    spawn(task) {
      context.running++;
      Promise.resolve(task(context)).finally(() => { context.running--; });
    },
    timer: {
      every(ms, run) { context.timers.push({ ms, run }); },
    },
    /**
     * Everything the fake app answers settles within one turn of the event loop, so the wait ends once two turns
     * leave the number of running tasks unchanged.
     */
    async idle() {
      const turn = () => new Promise((resolve) => setImmediate(resolve));
      for (let before = -1; before !== context.running;) {
        before = context.running;
        await turn();
        await turn();
      }
    },
    tick() {
      for (const timer of context.timers) {
        timer.run(context);
      }
    },
  }));
  return context;
}

/** @return {Mounted} */
export function mount() {
  const context = fakeContext();
  const view = new Mod();
  view.init(undefined, context);
  return { view, context, draw: () => view.render() };
}
