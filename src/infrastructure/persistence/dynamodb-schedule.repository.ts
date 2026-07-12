import { GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { CountryISO, Schedule, ScheduleStatus } from "../../domain/entities/schedule.entity";
import { IScheduleRepository } from "../../domain/repositories/schedule-repository.interface";
import { dynamoDocClient } from "../config/dynamodb-client";
import { env } from "../config/env";

interface ScheduleItem {
  scheduleId: number;
  insuredId: string;
  countryISO: CountryISO;
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: string;
  status: ScheduleStatus;
  createdAt: string;
  updatedAt: string;
}

const COUNTER_KEY = 0;

export class DynamoDbScheduleRepository implements IScheduleRepository {
  private async nextScheduleId(): Promise<number> {
    const result = await dynamoDocClient.send(
      new UpdateCommand({
        TableName: env.schedulesTable,
        Key: { scheduleId: COUNTER_KEY },
        UpdateExpression: "ADD currentValue :incr",
        ExpressionAttributeValues: { ":incr": 1 },
        ReturnValues: "UPDATED_NEW",
      }),
    );

    return result.Attributes?.currentValue as number;
  }

  async create(params: {
    insuredId: string;
    countryISO: CountryISO;
    centerId: number;
    specialtyId: number;
    medicId: number;
    date: string;
  }): Promise<Schedule> {
    const scheduleId = await this.nextScheduleId();

    const schedule = Schedule.create({ scheduleId, ...params });

    const item: ScheduleItem = {
      scheduleId: schedule.scheduleId,
      insuredId: schedule.insuredId,
      countryISO: schedule.countryISO,
      centerId: schedule.centerId,
      specialtyId: schedule.specialtyId,
      medicId: schedule.medicId,
      date: schedule.date,
      status: schedule.status,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    };

    await dynamoDocClient.send(
      new PutCommand({
        TableName: env.schedulesTable,
        Item: item,
      }),
    );

    return schedule;
  }

  async findById(scheduleId: number): Promise<Schedule | null> {
    const result = await dynamoDocClient.send(
      new GetCommand({
        TableName: env.schedulesTable,
        Key: { scheduleId },
      }),
    );

    if (!result.Item) {
      return null;
    }

    return Schedule.fromPersistence(result.Item as ScheduleItem);
  }

  async updateStatus(scheduleId: number, status: ScheduleStatus): Promise<void> {
    await dynamoDocClient.send(
      new UpdateCommand({
        TableName: env.schedulesTable,
        Key: { scheduleId },
        UpdateExpression: "SET #status = :status, updatedAt = :updatedAt",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":status": status,
          ":updatedAt": new Date().toISOString(),
        },
      }),
    );
  }
}
