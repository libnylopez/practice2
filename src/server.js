import { createServer } from 'http';
import app from './app.js';
import { env } from './config/env.js';

const server = createServer(app);
server.listen(env.PORT, () => {
  console.log(`[server] escuchando en http://localhost:${env.PORT} (${env.NODE_ENV})`);
});
