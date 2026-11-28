import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(
    `🚀 Library Book Management API is running on http://localhost:${env.PORT}`
  );
  console.log(`📚 Books Endpoint: http://localhost:${env.PORT}/api/books`);
  console.log(`❤️  Health Check:   http://localhost:${env.PORT}/health`);
});
