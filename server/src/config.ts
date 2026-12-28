import dotenv from 'dotenv';

dotenv.config();

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

export const config = {
  mongoUri: () => required('MONGO_URI'),
  jwtSecret: () => required('JWT_SECRET'),
  port: Number(process.env.PORT) || 5001,
  // Only needed when the client is hosted on a different domain.
  clientOrigin: process.env.CLIENT_ORIGIN,
};
