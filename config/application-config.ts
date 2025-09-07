import 'dotenv/config';

export const applicationConfig = {
  db: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },

  kafka: {
    host: process.env.KAFKA_BROKERS,
  },
};
