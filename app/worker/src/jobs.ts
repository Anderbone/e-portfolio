import type { PgBoss } from "pg-boss";

export type JobRegistration = {
  name: string;
  register: (boss: PgBoss) => Promise<void> | void;
};

export const workerJobs: JobRegistration[] = [];
