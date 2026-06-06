// =============================================
// AutoApply AI — Scholarship & Application Types
// =============================================

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  portalUrl?: string;
  /** Amount per year in INR */
  amount?: number;
  categoryEligibility: string[]; // ['SC', 'ST', 'OBC', 'EWS', 'GENERAL']
  minPercentage?: number;
  maxIncome?: number;
  applicableStates: string[];
  applicableCourses: string[];
  deadline?: string;
  isCentralGovt: boolean;
  isStateGovt: boolean;
  isPrivate: boolean;
  lastUpdated: string;
}

export type ApplicationStatus = 'draft' | 'filled' | 'submitted' | 'approved' | 'rejected';

export interface Application {
  id: string;
  userId: string;
  scholarshipId?: string;
  formUrl?: string;
  formName: string;
  status: ApplicationStatus;
  filledAt?: string;
  submittedAt?: string;
  notes?: string;
  createdAt: string;
  scholarship?: Scholarship;
}

export interface EligibilityResult {
  scholarshipId: string;
  scholarship: Scholarship;
  isEligible: boolean;
  /** Reasons why not eligible, or empty if eligible */
  reasons: string[];
  /** Fields missing from profile that prevent eligibility check */
  missingFields: string[];
}

export interface ScholarshipFilterParams {
  category?: string;
  state?: string;
  maxIncome?: number;
  course?: string;
  search?: string;
  deadlineBefore?: string;
  page?: number;
  limit?: number;
}

export interface ApplicationCreateRequest {
  scholarshipId?: string;
  formUrl?: string;
  formName: string;
  notes?: string;
}

export interface ApplicationUpdateRequest {
  status?: ApplicationStatus;
  notes?: string;
  submittedAt?: string;
}
