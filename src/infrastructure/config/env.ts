function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno: ${name}`);
  }
  return value;
}

export const env = {
  get schedulesTable(): string {
    return required("SCHEDULES_TABLE");
  },
  get snsTopicArn(): string {
    return required("SNS_TOPIC_ARN");
  },
  get eventBusName(): string {
    return process.env.EVENT_BUS_NAME || "default";
  },
  get dbSecretArn(): string {
    return required("DB_SECRET_ARN");
  },
  get sqlTableName(): string {
    return required("SQL_TABLE_NAME");
  },
  get awsRegion(): string {
    return process.env.AWS_REGION || "us-east-1";
  },
};
