// =============================================
// AutoApply AI — Form Matcher Service
// The core AI engine (rule-based + fuzzy matching)
// =============================================

import Fuse from 'fuse.js';
import { prisma } from '../server';

/** Field label variants — English + Hindi for 50+ common form field types */
const FIELD_LABEL_VARIANTS: Record<string, string[]> = {
  // ---- Personal Identity ----
  fullName: [
    'Full Name', 'Applicant Name', 'Your Name', 'Name of Applicant',
    'Student Name', 'Candidate Name', 'Name', 'First Name', 'Full name',
    'पूरा नाम', 'नाम', 'आवेदक का नाम', 'विद्यार्थी का नाम',
    'Name of Student', 'Name of the Applicant', 'Applicant\'s Name',
  ],
  fullNameHindi: [
    'Name in Hindi', 'हिंदी में नाम', 'नाम (हिंदी में)',
    'Applicant Name in Hindi', 'Name in Devanagari',
  ],
  dob: [
    'Date of Birth', 'DOB', 'Birth Date', 'D.O.B.', 'D.O.B',
    'जन्म तिथि', 'जन्मतिथि', 'Date of birth',
    'Birth date', 'Birthdate',
  ],
  gender: [
    'Gender', 'Sex', 'लिंग', 'Gender of Applicant',
    'Male/Female', 'Male / Female',
  ],
  category: [
    'Category', 'Caste Category', 'Social Category', 'Caste',
    'SC/ST/OBC/General', 'वर्ग', 'जाति', 'जाति वर्ग', 'श्रेणी',
    'Category (SC/ST/OBC/EWS/General)', 'Category of Applicant',
  ],
  religion: [
    'Religion', 'धर्म', 'Religion of Applicant',
  ],
  nationality: [
    'Nationality', 'राष्ट्रीयता', 'Citizen of', 'Country',
  ],

  // ---- Family ----
  fatherName: [
    "Father's Name", 'Father Name', "Father's name", 'Name of Father',
    'पिता का नाम', 'पिता/अभिभावक का नाम', "Father/Guardian's Name",
    'Guardian Name', 'Parent Name',
  ],
  motherName: [
    "Mother's Name", 'Mother Name', "Mother's name", 'Name of Mother',
    'माता का नाम', "Mother/Guardian's Name",
  ],
  guardianName: [
    'Guardian Name', "Guardian's Name", 'Name of Guardian',
    'अभिभावक का नाम',
  ],
  fatherOccupation: [
    "Father's Occupation", 'Father Occupation', 'Occupation of Father',
    "Guardian's Occupation", 'पिता का व्यवसाय',
    'Occupation of Parent/Guardian',
  ],
  annualIncome: [
    'Annual Income', 'Family Income', 'Annual Family Income',
    'Total Annual Income', 'Household Income', 'Income',
    'वार्षिक आय', 'पारिवारिक आय', 'कुल वार्षिक आय',
    'Annual Income (in Rs.)', 'Income of Family',
  ],

  // ---- Contact ----
  phone: [
    'Phone', 'Phone Number', 'Mobile Number', 'Mobile No.',
    'Contact Number', 'Mobile', 'Cell Phone', 'Telephone',
    'फोन नंबर', 'मोबाइल नंबर', 'संपर्क नंबर',
    'Phone No', 'Phone no.', 'Mob No', 'Mobile No',
  ],
  email: [
    'Email', 'Email Address', 'E-mail', 'Email ID', 'E-Mail ID',
    'ईमेल', 'ईमेल पता', 'Email id', 'Your Email',
    'E-mail Address', 'email address',
  ],

  // ---- ID ----
  aadhaarLast4: [
    'Aadhaar Number', 'Aadhaar No.', 'UID', 'Aadhaar',
    'आधार नंबर', 'आधार संख्या', 'Aadhar Number', 'Aadhar No',
    'AADHAAR', 'Aadhaar Card Number',
  ],

  // ---- Address ----
  addressLine1: [
    'Address', 'Address Line 1', 'Street Address', 'Residential Address',
    'Permanent Address', 'पता', 'स्थायी पता', 'Address Line',
    'House No.', 'House Number', 'Flat/House No',
  ],
  addressLine2: [
    'Address Line 2', 'Locality', 'Area', 'Landmark',
    'क्षेत्र', 'Address 2',
  ],
  villageTown: [
    'Village', 'Town', 'City', 'Village/Town', 'Village/City',
    'गाँव', 'शहर', 'गाँव/शहर', 'City/Town/Village',
  ],
  district: [
    'District', 'जिला', 'District Name',
  ],
  state: [
    'State', 'State/UT', 'राज्य', 'State Name',
    'State / Union Territory', 'State/Union Territory',
  ],
  pincode: [
    'PIN Code', 'Pincode', 'PIN', 'Postal Code', 'Zip Code',
    'पिन कोड', 'पिनकोड', 'Pin Code', 'ZIP', 'Area Pin Code',
  ],
  domicileState: [
    'Domicile State', 'Domicile', 'State of Domicile',
    'अधिवास राज्य', 'Domicile Certificate State',
  ],

  // ---- Education ----
  educationLevel: [
    'Education Level', 'Qualification', 'Course',
    'शिक्षा स्तर', 'योग्यता', 'Current Course',
    'Course Name', 'Present Course', 'Class/Course',
  ],
  boardUniversity: [
    'Board', 'University', 'Board/University',
    'बोर्ड', 'विश्वविद्यालय', 'Name of Board/University',
    'Board of Education', 'Examining Body',
  ],
  institutionName: [
    'Institution Name', 'College Name', 'School Name',
    'Name of Institution', 'Name of College', 'Name of School',
    'संस्थान का नाम', 'कॉलेज का नाम', 'विद्यालय का नाम',
    'Institute Name', 'College/School Name',
  ],
  yearOfPassing: [
    'Year of Passing', 'Passing Year', 'Year',
    'उत्तीर्ण वर्ष', 'Year of Completion', 'Passing year',
    'Year of Pass', 'Academic Year',
  ],
  percentage: [
    'Percentage', 'Marks %', 'Percentage of Marks',
    'प्रतिशत', 'अंक प्रतिशत', 'CGPA/Percentage',
    'Percentage/CGPA', 'Marks Percentage', '% of Marks',
  ],
  marksObtained: [
    'Marks Obtained', 'Total Marks Obtained', 'Marks scored',
    'प्राप्त अंक', 'Obtained Marks',
  ],
  totalMarks: [
    'Total Marks', 'Maximum Marks', 'Out of',
    'कुल अंक', 'पूर्णांक', 'Max Marks',
  ],
  rollNumber: [
    'Roll Number', 'Roll No.', 'Roll No', 'Enrollment Number',
    'रोल नंबर', 'अनुक्रमांक', 'Registration Number',
    'Enrolment No', 'Student ID',
  ],
  subjects: [
    'Subjects', 'Subject', 'Stream', 'Branch',
    'विषय', 'शाखा', 'Major Subject', 'Course Stream',
  ],
};

/** Flatten all variants into a searchable list for Fuse.js */
interface FuseItem {
  label: string;
  profileKey: string;
}

function buildFuseIndex(): Fuse<FuseItem> {
  const items: FuseItem[] = [];
  for (const [profileKey, variants] of Object.entries(FIELD_LABEL_VARIANTS)) {
    for (const label of variants) {
      items.push({ label, profileKey });
    }
  }
  
  return new Fuse(items, {
    keys: ['label'],
    threshold: 0.35,        // Fairly strict fuzzy matching
    includeScore: true,
    isCaseSensitive: false,
    minMatchCharLength: 2,
  });
}

const fuseIndex = buildFuseIndex();

interface MatchResult {
  profileKey: string;
  confidence: number;
  matchMethod: 'exact' | 'normalized' | 'fuzzy' | 'keyword';
}

/**
 * Match a single form field label to a profile key.
 * Uses 4-level matching strategy: exact → normalized → fuzzy → keyword.
 */
function matchLabel(label: string): MatchResult | null {
  if (!label || label.trim().length === 0) return null;
  
  const trimmed = label.trim();
  
  // 1. Exact match
  for (const [profileKey, variants] of Object.entries(FIELD_LABEL_VARIANTS)) {
    if (variants.includes(trimmed)) {
      return { profileKey, confidence: 1.0, matchMethod: 'exact' };
    }
  }
  
  // 2. Normalized match (lowercase, remove special chars)
  const normalized = trimmed.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s]/g, '').trim();
  for (const [profileKey, variants] of Object.entries(FIELD_LABEL_VARIANTS)) {
    for (const variant of variants) {
      const normalizedVariant = variant.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s]/g, '').trim();
      if (normalized === normalizedVariant) {
        return { profileKey, confidence: 0.95, matchMethod: 'normalized' };
      }
    }
  }
  
  // 3. Fuzzy match via Fuse.js
  const fuseResults = fuseIndex.search(trimmed);
  if (fuseResults.length > 0 && fuseResults[0].score !== undefined) {
    const best = fuseResults[0];
    const confidence = Math.round((1 - best.score!) * 100) / 100;
    if (confidence >= 0.6) {
      return {
        profileKey: best.item.profileKey,
        confidence,
        matchMethod: 'fuzzy',
      };
    }
  }
  
  // 4. Keyword overlap match
  const keywords = normalized.split(/\s+/);
  const keywordMap: Record<string, string[]> = {
    fullName: ['name', 'applicant', 'student', 'candidate', 'नाम'],
    dob: ['birth', 'dob', 'born', 'जन्म'],
    phone: ['phone', 'mobile', 'cell', 'contact', 'फोन', 'मोबाइल'],
    email: ['email', 'mail', 'ईमेल'],
    state: ['state', 'राज्य'],
    district: ['district', 'जिला'],
    pincode: ['pin', 'pincode', 'zip', 'postal', 'पिन'],
    fatherName: ['father', 'पिता'],
    motherName: ['mother', 'माता'],
    annualIncome: ['income', 'आय'],
    category: ['category', 'caste', 'जाति', 'वर्ग'],
    percentage: ['percentage', 'percent', 'cgpa', 'प्रतिशत'],
  };
  
  for (const [profileKey, kws] of Object.entries(keywordMap)) {
    if (keywords.some(k => kws.includes(k))) {
      return { profileKey, confidence: 0.7, matchMethod: 'keyword' };
    }
  }
  
  return null;
}

/**
 * Get the value for a profile key from the user's profile + education data.
 */
function getProfileValue(
  profile: Record<string, unknown>,
  education: Record<string, unknown> | null,
  key: string
): string | null {
  // Education fields come from the most recent education entry
  const eduFields = [
    'educationLevel', 'boardUniversity', 'institutionName',
    'yearOfPassing', 'percentage', 'marksObtained', 'totalMarks',
    'rollNumber', 'subjects',
  ];
  
  if (eduFields.includes(key) && education) {
    const eduKeyMap: Record<string, string> = {
      educationLevel: 'level',
      boardUniversity: 'boardUniversity',
      institutionName: 'institutionName',
      yearOfPassing: 'yearOfPassing',
      percentage: 'percentage',
      marksObtained: 'marksObtained',
      totalMarks: 'totalMarks',
      rollNumber: 'rollNumber',
      subjects: 'subjects',
    };
    const mappedKey = eduKeyMap[key] || key;
    const val = education[mappedKey];
    return val != null ? String(val) : null;
  }
  
  // Profile fields
  const val = profile[key];
  if (val === null || val === undefined) return null;
  
  // Format dates
  if (key === 'dob' && val instanceof Date) {
    return val.toISOString().split('T')[0]; // YYYY-MM-DD
  }
  
  return String(val);
}

export class FormMatcherService {
  /**
   * Match an array of detected form fields against a user's profile.
   * Returns matched fields with values and confidence scores.
   */
  async matchFields(
    userId: string,
    fields: Array<{ label: string; type: string; name?: string; index: number }>
  ) {
    // Fetch user profile and most recent education
    const profile = await prisma.profile.findUnique({
      where: { userId },
    });
    
    if (!profile) {
      return { matches: [], totalFields: fields.length, matchedCount: 0, unmatchedCount: fields.length };
    }
    
    const latestEducation = await prisma.education.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    
    const profileData = profile as unknown as Record<string, unknown>;
    const eduData = latestEducation as unknown as Record<string, unknown> | null;
    
    const matches: Array<{
      fieldIndex: number;
      profileKey: string;
      value: string;
      confidence: number;
      matchMethod: string;
    }> = [];
    
    const usedKeys = new Set<string>();
    
    for (const field of fields) {
      // Try matching by label first, then by name, then by placeholder
      const labelsToTry = [field.label, field.name].filter(Boolean) as string[];
      
      let bestMatch: MatchResult | null = null;
      
      for (const label of labelsToTry) {
        const result = matchLabel(label);
        if (result && (!bestMatch || result.confidence > bestMatch.confidence)) {
          bestMatch = result;
        }
      }
      
      if (bestMatch && !usedKeys.has(bestMatch.profileKey)) {
        const value = getProfileValue(profileData, eduData, bestMatch.profileKey);
        if (value) {
          matches.push({
            fieldIndex: field.index,
            profileKey: bestMatch.profileKey,
            value,
            confidence: bestMatch.confidence,
            matchMethod: bestMatch.matchMethod,
          });
          usedKeys.add(bestMatch.profileKey);
        }
      }
    }
    
    return {
      matches,
      totalFields: fields.length,
      matchedCount: matches.length,
      unmatchedCount: fields.length - matches.length,
    };
  }
}

export const formMatcherService = new FormMatcherService();
