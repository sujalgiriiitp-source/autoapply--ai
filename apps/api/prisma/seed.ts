// =============================================
// AutoApply AI — Database Seed Script
// Seeds 50 sample scholarships + 1 test user
// =============================================

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');
  
  // ---- Seed Test User ----
  const passwordHash = await bcrypt.hash('TestPass123', 12);
  
  const user = await prisma.user.upsert({
    where: { phone: '9876543210' },
    update: {},
    create: {
      phone: '9876543210',
      email: 'rahul@test.com',
      passwordHash,
      isVerified: true,
      languagePreference: 'hi',
      profile: {
        create: {
          fullName: 'Rahul Kumar',
          fullNameHindi: 'राहुल कुमार',
          dob: new Date('2003-05-15'),
          gender: 'male',
          category: 'OBC',
          religion: 'Hindu',
          nationality: 'Indian',
          fatherName: 'Suresh Kumar',
          motherName: 'Sunita Devi',
          fatherOccupation: 'Farmer',
          annualIncome: 180000,
          phone: '9876543210',
          email: 'rahul@test.com',
          aadhaarLast4: '4567',
          addressLine1: '123, Shanti Nagar',
          addressLine2: 'Near Bus Stand',
          villageTown: 'Lucknow',
          district: 'Lucknow',
          state: 'Uttar Pradesh',
          pincode: '226001',
          domicileState: 'Uttar Pradesh',
        },
      },
    },
  });
  
  // Add education entries
  await prisma.education.upsert({
    where: { id: 'seed-edu-10th' },
    update: {},
    create: {
      id: 'seed-edu-10th',
      userId: user.id,
      level: '10th',
      boardUniversity: 'CBSE',
      institutionName: 'Kendriya Vidyalaya, Lucknow',
      yearOfPassing: 2019,
      percentage: 87.6,
      marksObtained: 438,
      totalMarks: 500,
      rollNumber: 'KV2019LKO1234',
      subjects: 'Science, Maths, English, Hindi, Social Science',
    },
  });
  
  await prisma.education.upsert({
    where: { id: 'seed-edu-12th' },
    update: {},
    create: {
      id: 'seed-edu-12th',
      userId: user.id,
      level: '12th',
      boardUniversity: 'CBSE',
      institutionName: 'Kendriya Vidyalaya, Lucknow',
      yearOfPassing: 2021,
      percentage: 91.2,
      marksObtained: 456,
      totalMarks: 500,
      rollNumber: 'KV2021LKO5678',
      subjects: 'Physics, Chemistry, Mathematics, English, Computer Science',
    },
  });
  
  await prisma.education.upsert({
    where: { id: 'seed-edu-ug' },
    update: {},
    create: {
      id: 'seed-edu-ug',
      userId: user.id,
      level: 'UG',
      boardUniversity: 'University of Lucknow',
      institutionName: 'Institute of Engineering & Technology',
      yearOfPassing: 2025,
      percentage: 78.5,
      isCurrent: true,
      subjects: 'Computer Science & Engineering',
    },
  });
  
  console.log(`✅ Test user created: phone=9876543210, password=TestPass123`);
  
  // ---- Seed Scholarships ----
  const scholarships = [
    // Central Government
    { name: 'Post Matric Scholarship for SC Students', provider: 'Ministry of Social Justice & Empowerment', portalUrl: 'https://scholarships.gov.in', amount: 12000, categoryEligibility: ['SC'], minPercentage: 50, maxIncome: 250000, applicableStates: [], applicableCourses: ['UG', 'PG', 'Diploma'], deadline: '2026-10-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Post Matric Scholarship for ST Students', provider: 'Ministry of Tribal Affairs', portalUrl: 'https://scholarships.gov.in', amount: 12000, categoryEligibility: ['ST'], minPercentage: 50, maxIncome: 250000, applicableStates: [], applicableCourses: ['UG', 'PG', 'Diploma'], deadline: '2026-10-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Post Matric Scholarship for OBC Students', provider: 'Ministry of Social Justice & Empowerment', portalUrl: 'https://scholarships.gov.in', amount: 7500, categoryEligibility: ['OBC'], minPercentage: 50, maxIncome: 150000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-11-15', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Central Sector Scheme of Scholarship (CSSS)', provider: 'Department of Higher Education', portalUrl: 'https://scholarships.gov.in', amount: 20000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 80, maxIncome: 800000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-11-30', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Merit Cum Means Scholarship for Minorities', provider: 'Ministry of Minority Affairs', portalUrl: 'https://scholarships.gov.in', amount: 25000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 250000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-09-30', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Pre Matric Scholarship for Minorities', provider: 'Ministry of Minority Affairs', portalUrl: 'https://scholarships.gov.in', amount: 6000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 100000, applicableStates: [], applicableCourses: ['10th'], deadline: '2026-09-30', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Prime Minister Scholarship Scheme (PMSS)', provider: 'Ministry of Defence', portalUrl: 'https://scholarships.gov.in', amount: 36000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: null, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-10-15', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'AICTE Pragati Scholarship for Girls', provider: 'AICTE', portalUrl: 'https://scholarships.gov.in', amount: 50000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 800000, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-12-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'AICTE Saksham Scholarship for PWD', provider: 'AICTE', portalUrl: 'https://scholarships.gov.in', amount: 50000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 800000, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-12-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'National Means Cum Merit Scholarship (NMMSS)', provider: 'Department of School Education', portalUrl: 'https://scholarships.gov.in', amount: 12000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 55, maxIncome: 350000, applicableStates: [], applicableCourses: ['12th'], deadline: '2026-10-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    
    // State Scholarships — Uttar Pradesh
    { name: 'UP Post Matric Scholarship (OBC)', provider: 'UP Social Welfare Department', portalUrl: 'https://scholarship.up.gov.in', amount: 10000, categoryEligibility: ['OBC'], minPercentage: 45, maxIncome: 200000, applicableStates: ['Uttar Pradesh'], applicableCourses: ['UG', 'PG'], deadline: '2026-11-30', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    { name: 'UP Pre Matric Scholarship (SC)', provider: 'UP Social Welfare Department', portalUrl: 'https://scholarship.up.gov.in', amount: 6000, categoryEligibility: ['SC'], minPercentage: 40, maxIncome: 200000, applicableStates: ['Uttar Pradesh'], applicableCourses: ['10th'], deadline: '2026-11-30', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    { name: 'UP Post Matric Scholarship (SC)', provider: 'UP Social Welfare Department', portalUrl: 'https://scholarship.up.gov.in', amount: 12000, categoryEligibility: ['SC'], minPercentage: 45, maxIncome: 250000, applicableStates: ['Uttar Pradesh'], applicableCourses: ['UG', 'PG'], deadline: '2026-11-30', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Maharashtra
    { name: 'Rajarshi Shahu Maharaj Merit Scholarship', provider: 'Maharashtra State Government', portalUrl: 'https://mahadbt.maharashtra.gov.in', amount: 20000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS'], minPercentage: 60, maxIncome: 250000, applicableStates: ['Maharashtra'], applicableCourses: ['UG', 'PG'], deadline: '2026-09-30', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    { name: 'Maharashtra EBC Scholarship', provider: 'Maharashtra State Government', portalUrl: 'https://mahadbt.maharashtra.gov.in', amount: 15000, categoryEligibility: ['GENERAL', 'OBC'], minPercentage: 50, maxIncome: 200000, applicableStates: ['Maharashtra'], applicableCourses: ['UG'], deadline: '2026-10-31', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Bihar
    { name: 'Bihar Post Matric Scholarship (BC/EBC)', provider: 'Bihar Welfare Department', portalUrl: 'https://pmsonline.bih.nic.in', amount: 15000, categoryEligibility: ['OBC', 'EWS'], minPercentage: 50, maxIncome: 150000, applicableStates: ['Bihar'], applicableCourses: ['UG', 'PG'], deadline: '2026-10-31', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    { name: 'Mukhyamantri Kanya Utthan Yojana', provider: 'Bihar State Government', portalUrl: 'https://ekalyan.bih.nic.in', amount: 25000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: null, applicableStates: ['Bihar'], applicableCourses: ['UG'], deadline: '2026-12-31', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Rajasthan
    { name: 'Rajasthan Ambedkar DBT Scholarship', provider: 'Rajasthan Social Justice Department', portalUrl: 'https://sje.rajasthan.gov.in', amount: 20000, categoryEligibility: ['SC', 'ST'], minPercentage: 60, maxIncome: 250000, applicableStates: ['Rajasthan'], applicableCourses: ['UG', 'PG'], deadline: '2026-11-15', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Madhya Pradesh
    { name: 'MP Post Matric Scholarship (SC/ST)', provider: 'MP Tribal Welfare Department', portalUrl: 'https://scholarshipportal.mp.nic.in', amount: 15000, categoryEligibility: ['SC', 'ST'], minPercentage: 50, maxIncome: 300000, applicableStates: ['Madhya Pradesh'], applicableCourses: ['UG', 'PG'], deadline: '2026-10-31', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Tamil Nadu
    { name: 'TN BC/MBC Scholarship', provider: 'Tamil Nadu BC/MBC Welfare Department', portalUrl: 'https://www.tndms.tn.gov.in', amount: 12000, categoryEligibility: ['OBC'], minPercentage: 50, maxIncome: 200000, applicableStates: ['Tamil Nadu'], applicableCourses: ['UG', 'PG'], deadline: '2026-09-30', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Karnataka
    { name: 'Karnataka Vidyasiri Scholarship', provider: 'Karnataka BWD', portalUrl: 'https://karepass.cgg.gov.in', amount: 15000, categoryEligibility: ['SC', 'ST', 'OBC'], minPercentage: 50, maxIncome: 200000, applicableStates: ['Karnataka'], applicableCourses: ['UG', 'PG'], deadline: '2026-10-15', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — West Bengal
    { name: 'WB Swami Vivekananda Scholarship', provider: 'West Bengal Higher Education Department', portalUrl: 'https://svmcm.wbhed.gov.in', amount: 12000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: 250000, applicableStates: ['West Bengal'], applicableCourses: ['UG', 'PG'], deadline: '2026-12-31', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Gujarat
    { name: 'Gujarat Digital Scholarship', provider: 'Gujarat Social Justice Department', portalUrl: 'https://digitalgujarat.gov.in', amount: 10000, categoryEligibility: ['SC', 'ST', 'OBC'], minPercentage: 50, maxIncome: 150000, applicableStates: ['Gujarat'], applicableCourses: ['UG'], deadline: '2026-11-30', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Andhra Pradesh
    { name: 'AP Jnanabhumi Scholarship', provider: 'AP Social Welfare Department', portalUrl: 'https://jnanabhumi.ap.gov.in', amount: 20000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS'], minPercentage: 50, maxIncome: 200000, applicableStates: ['Andhra Pradesh'], applicableCourses: ['UG', 'PG'], deadline: '2026-10-31', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // State Scholarships — Telangana
    { name: 'Telangana ePASS Scholarship', provider: 'Telangana Social Welfare', portalUrl: 'https://telanganaepass.cgg.gov.in', amount: 15000, categoryEligibility: ['SC', 'ST', 'OBC'], minPercentage: 50, maxIncome: 200000, applicableStates: ['Telangana'], applicableCourses: ['UG', 'PG'], deadline: '2026-11-15', isCentralGovt: false, isStateGovt: true, isPrivate: false },
    
    // Private Scholarships
    { name: 'Tata Trusts Scholarship', provider: 'Tata Trusts', portalUrl: 'https://www.tatatrusts.org', amount: 50000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: 400000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-08-31', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Reliance Foundation Scholarship', provider: 'Reliance Foundation', portalUrl: 'https://www.reliancefoundation.org', amount: 200000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: null, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-07-31', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Wipro WISE Scholarship for Women', provider: 'Wipro Foundation', portalUrl: 'https://www.wipro.com', amount: 100000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 65, maxIncome: null, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-08-15', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'HDFC Parivartan ECSS Scholarship', provider: 'HDFC Bank', portalUrl: 'https://www.hdfcbank.com', amount: 75000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 55, maxIncome: 250000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-09-15', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Kotak Kanya Scholarship', provider: 'Kotak Mahindra Group', portalUrl: 'https://www.kotak.com', amount: 150000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 85, maxIncome: 250000, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-10-31', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Azim Premji Foundation Scholarship', provider: 'Azim Premji Foundation', portalUrl: 'https://azimpremjifoundation.org', amount: 100000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: 300000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-08-31', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Adobe India Women in Tech Scholarship', provider: 'Adobe Systems', portalUrl: 'https://www.adobe.com', amount: 200000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 70, maxIncome: null, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-09-30', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Google Generation Scholarship', provider: 'Google', portalUrl: 'https://buildyourfuture.withgoogle.com', amount: 80000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 70, maxIncome: null, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-12-15', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Infosys Foundation Scholarship', provider: 'Infosys Foundation', portalUrl: 'https://www.infosys.com', amount: 120000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: 300000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-10-15', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Swami Dayanand Education Foundation Scholarship', provider: 'SDEF', portalUrl: 'https://www.sfrh.in', amount: 30000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 200000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-11-30', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'LIC Golden Jubilee Scholarship', provider: 'LIC of India', portalUrl: 'https://www.licindia.in', amount: 20000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: 200000, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-12-31', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Fair and Lovely Foundation Scholarship', provider: 'Unilever Foundation', portalUrl: 'https://www.unilever.com', amount: 50000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 250000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-08-15', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Sitaram Jindal Foundation Scholarship', provider: 'Sitaram Jindal Foundation', portalUrl: 'https://www.sitaramjindalfoundation.org', amount: 25000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 60, maxIncome: 200000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-10-31', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Buddy4Study India STEM Scholarship', provider: 'Buddy4Study', portalUrl: 'https://www.buddy4study.com', amount: 60000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 65, maxIncome: 400000, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-09-30', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Vidyasaarathi Scholarship by NSDL', provider: 'NSDL e-Governance', portalUrl: 'https://www.vidyasaarathi.co.in', amount: 40000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 55, maxIncome: 300000, applicableStates: [], applicableCourses: ['UG', 'PG'], deadline: '2026-11-15', isCentralGovt: false, isStateGovt: false, isPrivate: true },
    { name: 'Maulana Azad National Fellowship', provider: 'UGC', portalUrl: 'https://www.ugc.gov.in', amount: 300000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 55, maxIncome: null, applicableStates: [], applicableCourses: ['PhD'], deadline: '2026-07-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'INSPIRE Scholarship for Higher Education', provider: 'Department of Science & Technology', portalUrl: 'https://online-inspire.gov.in', amount: 80000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 85, maxIncome: null, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-10-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Kishore Vaigyanik Protsahan Yojana (KVPY)', provider: 'IISc Bangalore', portalUrl: 'https://www.kvpy.iisc.ac.in', amount: 80000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 75, maxIncome: null, applicableStates: [], applicableCourses: ['UG'], deadline: '2026-09-15', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'ISHAN UDAY Scholarship for NE Region', provider: 'UGC', portalUrl: 'https://www.ugc.gov.in', amount: 78000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 450000, applicableStates: ['Assam', 'Arunachal Pradesh', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura'], applicableCourses: ['UG', 'PG'], deadline: '2026-10-31', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Begum Hazrat Mahal National Scholarship', provider: 'Maulana Azad Education Foundation', portalUrl: 'https://bhmnsmaef.org', amount: 12000, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: 200000, applicableStates: [], applicableCourses: ['10th', '12th'], deadline: '2026-09-30', isCentralGovt: true, isStateGovt: false, isPrivate: false },
    { name: 'Indira Gandhi Scholarship for Single Girl Child', provider: 'UGC', portalUrl: 'https://www.ugc.gov.in', amount: 36200, categoryEligibility: ['SC', 'ST', 'OBC', 'EWS', 'GENERAL'], minPercentage: 50, maxIncome: null, applicableStates: [], applicableCourses: ['PG'], deadline: '2026-11-30', isCentralGovt: true, isStateGovt: false, isPrivate: false },
  ];
  
  for (const s of scholarships) {
    await prisma.scholarship.create({
      data: {
        name: s.name,
        provider: s.provider,
        portalUrl: s.portalUrl,
        amount: s.amount,
        categoryEligibility: JSON.stringify(s.categoryEligibility),
        minPercentage: s.minPercentage,
        maxIncome: s.maxIncome,
        applicableStates: JSON.stringify(s.applicableStates),
        applicableCourses: JSON.stringify(s.applicableCourses),
        deadline: s.deadline ? new Date(s.deadline) : null,
        isCentralGovt: s.isCentralGovt,
        isStateGovt: s.isStateGovt,
        isPrivate: s.isPrivate,
      },
    });
  }
  
  console.log(`✅ ${scholarships.length} scholarships seeded`);
  console.log('🎉 Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
