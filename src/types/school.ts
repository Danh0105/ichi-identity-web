export type SchoolStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export interface School {
  id: string;
  code: string;
  name: string;
  address: string;
  status: SchoolStatus;
  studentCount: number;
  teacherCount: number;
  classCount: number;
  /** Google Workspace OU path — null until auto-creation first succeeds (or Google Workspace is disabled). */
  googleOrgUnitPath: string | null;
  createdAt: string;
}

/** CreateSchoolDto - the backend rejects unknown properties, and `status` isn't one of these (new schools always start ACTIVE server-side). */
export interface SchoolFormValues {
  name: string;
  address: string;
}

/** UpdateSchoolDto - status is only ever changed by editing an existing school. */
export interface SchoolUpdateValues extends SchoolFormValues {
  status: SchoolStatus;
}
