import { createApp } from './app.js';
import { createContext } from './context.js';
import { runDailyTasks } from './jobs/daily.js';
import { seed } from './seed/seed.js';

const port = Number(process.env.PORT ?? 4000);
const ctx = createContext();
seed(ctx);

const app = createApp(ctx);
app.listen({ port, host: '127.0.0.1' }).then(() => console.log(`Library API on http://localhost:${port}`));

// The daily tasks run at the start and then every hour; each of them can safely run more than once a day
runDailyTasks(ctx);
setInterval(() => runDailyTasks(ctx), 60 * 60 * 1000);
