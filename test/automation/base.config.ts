import { devices, type ReporterDescription } from "@playwright/test";

const baseConfig = {
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? 1 : undefined,
  tag: process.env.CI_ENVIRONMENT_NAME,
  reporter: (process.env.CI
    ? [["blob"], ["github"]]
    : [["list"], ["html"]]) as ReporterDescription[],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ],
  webServer: {
    reuseExistingServer: !process.env.CI
  }
};

export default baseConfig;
