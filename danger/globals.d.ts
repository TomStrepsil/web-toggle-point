import type * as Danger from "danger";

declare global {
  const danger: typeof Danger.danger;
  const fail: typeof Danger.fail;
  const schedule: typeof Danger.schedule;
}
