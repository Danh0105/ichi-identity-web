export type AssignmentStatus = "TODO" | "IN_PROGRESS" | "COMPLETED";

export interface Assignment {
  id: string;
  title: string;
  courseTitle: string;
  deadline: string;
  status: AssignmentStatus;
  score?: number;
}

export interface Achievement {
  id: string;
  type: "BADGE" | "CERTIFICATE" | "PRODUCT";
  title: string;
  description?: string;
  earnedAt: string;
  imageUrl?: string;
}

export interface AchievementSummary {
  totalScore: number;
  badges: Achievement[];
  certificates: Achievement[];
  products: Achievement[];
}
