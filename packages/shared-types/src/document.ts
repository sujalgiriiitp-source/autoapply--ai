// =============================================
// AutoApply AI — Document Types
// =============================================

export type DocumentType =
  | 'photo'
  | 'signature'
  | 'aadhaar'
  | 'marksheet_10th'
  | 'marksheet_12th'
  | 'degree'
  | 'income_certificate'
  | 'caste_certificate'
  | 'domicile_certificate'
  | 'other';

export type DocumentSource = 'upload' | 'digilocker';

export interface Document {
  id: string;
  userId: string;
  docType: DocumentType;
  originalFilename: string;
  storedPath: string;
  fileSizeKb: number;
  mimeType: string;
  source: DocumentSource;
  isVerified: boolean;
  uploadedAt: string;
}

export interface DocumentUploadRequest {
  docType: DocumentType;
  file: File; // Browser File API
}

export interface DocumentListResponse {
  documents: Document[];
  totalCount: number;
}

export interface SignedUrlResponse {
  url: string;
  expiresAt: string;
}
