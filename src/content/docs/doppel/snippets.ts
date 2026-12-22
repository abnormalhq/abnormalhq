/** Commands of the Doppel pages, the same in both languages. They are the ones in mail's apps/browser-worker/README.md and on the console's setup card. */
import { doppelConsole } from "~/data/site.ts";

/** The console's Doppel page opens on the identities; the license and the workers have pages of their own. */
export const consoleLicense = `${doppelConsole}/license`;
export const consoleWorkers = `${doppelConsole}/workers`;
export const consoleSignup = "https://console.abnormalhq.com/signup";

export const checksums = "shasum -a 256 doppel-*";

export const installWorker = `tar -xzf doppel-kernel-*.tar.gz
npm install --global ./doppel-worker-*.tgz
doppel-worker --help`;

/** What the console's "Copy commands" gives for a Mac. The token is asked for, so it stays out of the shell's history. */
export const startWorker = `(
  export DOPPEL_KERNEL_PATH='/path/to/Chromium.app'
  export BROWSER_WORKER_ALLOWED_ORIGINS='https://example.com'
  printf 'BROWSER_WORKER_TOKEN '
  read -rs BROWSER_WORKER_TOKEN || exit 1
  echo
  export BROWSER_WORKER_TOKEN
  doppel-worker
)`;

export const backupKey = "openssl rand -hex 32";

export const claudePlugin = `claude plugin marketplace add abnormalhq/plugins
claude plugin install doppel-worker@abnormalhq`;

export const codexPlugin = `codex plugin marketplace add abnormalhq/plugins
codex plugin add doppel-worker@abnormalhq
codex mcp login doppel_worker --scopes browser:read,browser:write`;
