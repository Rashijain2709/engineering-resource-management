import dotenv from 'dotenv';

dotenv.config();

const required = (name: string) => {
  const raw = process.env[name];
  const value = raw?.trim(); // pasted values often carry a stray space or line break
  if (!value) throw new Error(`Environment variable ${name} is ${raw === undefined ? 'not set' : 'empty'}`);
  return value;
};

/** Problems with the required settings, for the logs. Never includes a value. */
export const settingProblems = () =>
  ['MONGO_URI', 'JWT_SECRET'].flatMap((name) => {
    try {
      required(name);
      return [];
    } catch (err) {
      return [(err as Error).message];
    }
  });

export const config = {
  // The password can be its own setting, so nobody has to paste it into the middle of the link.
  mongoUri: () => required('MONGO_URI').replace('<password>', () => encodeURIComponent(required('MONGO_PASSWORD'))),
  jwtSecret: () => required('JWT_SECRET'),
  port: Number(process.env.PORT) || 5001,
  // Only needed when the client is hosted on a different domain.
  clientOrigin: process.env.CLIENT_ORIGIN,
};
