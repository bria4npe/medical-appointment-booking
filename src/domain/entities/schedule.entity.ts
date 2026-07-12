export type CountryISO = "PE" | "CL";

export type ScheduleStatus = "created" | "pending" | "completed";

export interface ScheduleProps {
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

export class Schedule {
  public readonly scheduleId: number;
  public readonly insuredId: string;
  public readonly countryISO: CountryISO;
  public readonly centerId: number;
  public readonly specialtyId: number;
  public readonly medicId: number;
  public readonly date: string;
  public readonly status: ScheduleStatus;
  public readonly createdAt: string;
  public readonly updatedAt: string;

  private constructor(props: ScheduleProps) {
    this.scheduleId = props.scheduleId;
    this.insuredId = props.insuredId;
    this.countryISO = props.countryISO;
    this.centerId = props.centerId;
    this.specialtyId = props.specialtyId;
    this.medicId = props.medicId;
    this.date = props.date;
    this.status = props.status;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(params: {
    scheduleId: number;
    insuredId: string;
    countryISO: CountryISO;
    centerId: number;
    specialtyId: number;
    medicId: number;
    date: string;
  }): Schedule {
    const now = new Date().toISOString();
    return new Schedule({
      ...params,
      status: "created",
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: ScheduleProps): Schedule {
    return new Schedule(props);
  }

  withStatus(status: ScheduleStatus): Schedule {
    return new Schedule({
      ...this,
      status,
      updatedAt: new Date().toISOString(),
    });
  }
}
