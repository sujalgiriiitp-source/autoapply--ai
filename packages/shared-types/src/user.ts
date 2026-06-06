// =============================================
// AutoApply AI — User & Auth Types
// =============================================

export interface User {
  id: string;
  phone: string;
  email?: string;
  isVerified: boolean;
  languagePreference: 'hi' | 'en';
  createdAt: string;
  lastLogin?: string;
}

export interface Profile {
  id: string;
  userId: string;
  fullName?: string;
  fullNameHindi?: string;
  dob?: string; // ISO date string
  gender?: 'male' | 'female' | 'other';
  category?: 'SC' | 'ST' | 'OBC' | 'EWS' | 'GENERAL';
  religion?: string;
  nationality: string;
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  fatherOccupation?: string;
  annualIncome?: number;
  phone?: string;
  email?: string;
  aadhaarLast4?: string; // NEVER store full Aadhaar
  addressLine1?: string;
  addressLine2?: string;
  villageTown?: string;
  district?: string;
  state?: string;
  pincode?: string;
  domicileState?: string;
  updatedAt: string;
}

export interface Education {
  id: string;
  userId: string;
  level: '10th' | '12th' | 'UG' | 'PG' | 'Diploma' | 'PhD';
  boardUniversity?: string;
  institutionName?: string;
  yearOfPassing?: number;
  percentage?: number;
  marksObtained?: number;
  totalMarks?: number;
  rollNumber?: string;
  subjects?: string;
  isCurrent: boolean;
  createdAt: string;
}

export interface RegisterRequest {
  phone: string;
  email?: string;
  password: string;
}

export interface LoginRequest {
  phoneOrEmail: string;
  password: string;
}

export interface OTPVerifyRequest {
  phone: string;
  otp: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface ProfileUpdateRequest {
  fullName?: string;
  fullNameHindi?: string;
  dob?: string;
  gender?: 'male' | 'female' | 'other';
  category?: 'SC' | 'ST' | 'OBC' | 'EWS' | 'GENERAL';
  religion?: string;
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  fatherOccupation?: string;
  annualIncome?: number;
  aadhaarLast4?: string;
  addressLine1?: string;
  addressLine2?: string;
  villageTown?: string;
  district?: string;
  state?: string;
  pincode?: string;
  domicileState?: string;
}

export interface EducationCreateRequest {
  level: Education['level'];
  boardUniversity?: string;
  institutionName?: string;
  yearOfPassing?: number;
  percentage?: number;
  marksObtained?: number;
  totalMarks?: number;
  rollNumber?: string;
  subjects?: string;
  isCurrent?: boolean;
}
