import app from './app';
import { config } from './config';
import { connectDb } from './db';

config.jwtSecret(); // stop at startup, not at the first login, if this is missing

connectDb()
  .then(() => app.listen(config.port, () => console.log(`Server running on port ${config.port}`)))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
