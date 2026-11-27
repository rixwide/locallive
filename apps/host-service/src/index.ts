import { DEFAULT_HTTP_PORT } from '@locallive/shared';
import { createAppServer } from './server.js';

const port = Number(process.env.PORT ?? DEFAULT_HTTP_PORT);
const host = process.env.HOST ?? '0.0.0.0';

createAppServer().listen(port, host, () => {
  console.log(`LocalLive host service listening on http://${host}:${port}`);
});
