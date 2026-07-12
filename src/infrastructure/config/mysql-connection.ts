import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import mysql, { Pool } from "mysql2/promise";
import { env } from "./env";

interface DbSecret {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

const secretsClient = new SecretsManagerClient({ region: env.awsRegion });

let cachedPool: Pool | null = null;

async function fetchSecret(): Promise<DbSecret> {
  const response = await secretsClient.send(
    new GetSecretValueCommand({ SecretId: env.dbSecretArn }),
  );
  if (!response.SecretString) {
    throw new Error("El secreto de RDS no tiene SecretString.");
  }
  return JSON.parse(response.SecretString) as DbSecret;
}

export async function getMySqlPool(): Promise<Pool> {
  if (cachedPool) {
    return cachedPool;
  }

  const secret = await fetchSecret();

  cachedPool = mysql.createPool({
    host: secret.host,
    port: secret.port,
    user: secret.username,
    password: secret.password,
    database: secret.database,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  });

  return cachedPool;
}
