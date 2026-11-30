import { execFileSync, spawn } from 'node:child_process';

// Read keys from the running local stack; never fall back to the hosted project.
const status = JSON.parse(execFileSync('node_modules/.bin/supabase', ['status', '-o', 'json'], { encoding: 'utf8' }));
const url = new URL(status.API_URL);
if (url.hostname !== '127.0.0.1' || !status.ANON_KEY) {
  throw new Error('E2E requires a running local Supabase stack with an anon key.');
}

const server = spawn('node_modules/.bin/vite', ['--config', 'web-messenger/vite.config.ts', '--host', '127.0.0.1', '--port', '4174', '--strictPort'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    SUPABASE_URL: url.origin,
    VITE_SUPABASE_URL: url.origin,
    SUPABASE_PUBLISHABLE_KEY: status.ANON_KEY,
    VITE_SUPABASE_PUBLISHABLE_KEY: status.ANON_KEY,
    VITE_SUPABASE_ANON_KEY: status.ANON_KEY,
    AUTH_COOKIE_SECRET: '',
    AUTH_COOKIE_SECURE: 'false',
  },
});
server.on('exit', (code, signal) => process.exit(signal ? 1 : code ?? 1));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill(signal));
