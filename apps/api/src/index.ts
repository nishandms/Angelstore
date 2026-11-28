import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app.js';

const PORT = process.env.PORT || 4000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 AngelStore Multi-Tenant API Server running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🌐 Base Platform Domain: ${process.env.PLATFORM_BASE_DOMAIN || 'angelstore.local'}`);
  console.log(`======================================================\n`);
});
