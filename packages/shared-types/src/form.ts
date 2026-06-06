// =============================================
// AutoApply AI — Form & AI Matching Types
// =============================================

/** A single form field detected by the Chrome Extension content script */
export interface DetectedFormField {
  /** Label text extracted from the form */
  label: string;
  /** HTML input type (text, email, date, select, textarea, etc.) */
  type: string;
  /** HTML name attribute */
  name?: string;
  /** HTML id attribute */
  id?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Index in the detected fields array */
  index: number;
}

/** Result of matching a form field to a profile key */
export interface FieldMatch {
  /** Index of the matched field in the detected array */
  fieldIndex: number;
  /** Profile key this field maps to (e.g., 'fullName', 'dob', 'fatherName') */
  profileKey: string;
  /** Value to fill from the user's profile */
  value: string;
  /** Match confidence: 0.0 to 1.0 */
  confidence: number;
  /** How the match was determined */
  matchMethod: 'exact' | 'normalized' | 'fuzzy' | 'keyword';
}

/** Request from extension to backend for form matching */
export interface FormMatchRequest {
  fields: DetectedFormField[];
}

/** Response from backend with matched fields */
export interface FormMatchResponse {
  matches: FieldMatch[];
  /** Total fields in the form */
  totalFields: number;
  /** Number of fields successfully matched */
  matchedCount: number;
  /** Number of unmatched fields */
  unmatchedCount: number;
}

/** Fill action logged for audit trail */
export interface FillAction {
  id: string;
  userId: string;
  formUrl: string;
  formTitle?: string;
  fieldsDetected: number;
  fieldsFilled: number;
  filledAt: string;
}

/** Profile keys that the matcher understands */
export type ProfileFieldKey =
  | 'fullName'
  | 'fullNameHindi'
  | 'dob'
  | 'gender'
  | 'category'
  | 'religion'
  | 'nationality'
  | 'fatherName'
  | 'motherName'
  | 'guardianName'
  | 'fatherOccupation'
  | 'annualIncome'
  | 'phone'
  | 'email'
  | 'aadhaarLast4'
  | 'addressLine1'
  | 'addressLine2'
  | 'villageTown'
  | 'district'
  | 'state'
  | 'pincode'
  | 'domicileState'
  // Education fields (most recent)
  | 'educationLevel'
  | 'boardUniversity'
  | 'institutionName'
  | 'yearOfPassing'
  | 'percentage'
  | 'marksObtained'
  | 'totalMarks'
  | 'rollNumber'
  | 'subjects';
