export interface ScheduleConfirmedEvent {
  scheduleId: number;
}

export interface IConfirmationPublisher {
  publishConfirmed(event: ScheduleConfirmedEvent): Promise<void>;
}
