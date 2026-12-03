// What the tests' stand-ins for Herdr add to Herdr's types, for the tests' type check only (tests/jsconfig.json).
// The mod's own check never reads this file

interface Recorded {
  kind: string;
  args: unknown[];
  id: string | null;
  children: (NativeElement | string | number)[];
  handlers: Record<string, ((...args: unknown[]) => unknown)[]>;
  style: Record<string, unknown>;
  hover: Record<string, unknown> | null;
  focus: Record<string, unknown> | null;
  trigger: NativeElement | null;
  content: NativeElement | null;
}

declare module "gpui-kit" {
  interface NativeElement {
    /** What the stand-in recorded; Herdr's own elements have no such field */
    $: Recorded;
  }
}

interface FakeContext extends AsyncContext {
  notified: number;
  stopped: boolean;
  running: number;
  timers: { ms: number; run: (context: FakeContext) => void }[];
  idle(): Promise<void>;
  tick(): void;
}

interface Mounted {
  view: import("../mods/review-badge/main.js").default;
  context: FakeContext;
  draw(): NativeElement;
}
