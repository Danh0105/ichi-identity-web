export type Role = "STUDENT" | "TEACHER" | "PARENT" | "SCHOOL_ADMIN" | "ICHI_ADMIN";

export type AccountStatus = "ACTIVE" | "LOCKED" | "SUSPENDED" | "PROVISIONING" | "FAILED";

export interface UserSchoolRef {
  id: string;
  name: string;
}

export interface UserClassRef {
  id: string;
  name: string;
}

export interface CurrentUser {
  id: string;
  username: string;
  displayName: string;
  roles: Role[];
  schools: UserSchoolRef[];
  classes: UserClassRef[];
  status?: AccountStatus;
  avatarUrl?: string;
}
