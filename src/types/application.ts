export type IntegrationType =
  | "ICHI_NATIVE"
  | "OIDC"
  | "SAML"
  | "GOOGLE"
  | "MICROSOFT"
  | "REST_API"
  | "LTI"
  | "EXTERNAL_LINK";

export type ApplicationStatus = "ACTIVE" | "INACTIVE";

export type SamlLaunchMode = "IDP_INITIATED" | "SP_INITIATED";

export interface ApplicationSamlConfig {
  launchMode?: SamlLaunchMode;
  idpInitiatedSsoUrlName?: string;
  spInitiatedLoginUrl?: string;
  relayState?: string;
  requireEmail: boolean;
  allowedEmailDomains: string[];
}

export interface ApplicationFormSamlConfig extends ApplicationSamlConfig {
  launchMode: SamlLaunchMode;
}

export interface Application {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
  integrationType: IntegrationType;
  launchUrl?: string | null;
  clientId?: string | null;
  config?: ApplicationSamlConfig | null;
  status: ApplicationStatus;
}

export interface ApplicationFormValues {
  code: string;
  name: string;
  description: string;
  logoUrl?: string;
  integrationType: IntegrationType;
  launchUrl?: string;
  clientId?: string;
  config?: ApplicationFormSamlConfig;
  status: ApplicationStatus;
}

export const APPLICATION_ASSIGNMENT_TARGET_TYPES = ["USER", "CLASS", "SCHOOL", "COURSE"] as const;

export type ApplicationAssignmentTargetType = (typeof APPLICATION_ASSIGNMENT_TARGET_TYPES)[number];

export type CreateApplicationAssignmentInput =
  | { targetType: "USER"; userId: string }
  | { targetType: "CLASS"; classId: string }
  | { targetType: "SCHOOL"; schoolId: string }
  | { targetType: "COURSE"; courseId: string };

interface AssignmentTargetReference {
  id: string;
  name?: string;
  code?: string;
  displayName?: string;
  studentCode?: string;
}

export interface ApplicationAssignment {
  id: string;
  applicationId?: string;
  targetType: ApplicationAssignmentTargetType;
  userId?: string | null;
  classId?: string | null;
  schoolId?: string | null;
  courseId?: string | null;
  targetId?: string;
  targetName?: string;
  user?: AssignmentTargetReference;
  student?: AssignmentTargetReference;
  class?: AssignmentTargetReference;
  school?: AssignmentTargetReference;
  course?: AssignmentTargetReference;
  createdAt?: string;
}

export type LaunchMethod = "REDIRECT" | "NEW_TAB" | "POST_FORM";

export interface ApplicationLaunchResult {
  redirectUrl: string;
  launchMethod: LaunchMethod;
}
