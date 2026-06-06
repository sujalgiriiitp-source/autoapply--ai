// =============================================
// AutoApply AI — i18n (Hindi/English translations)
// =============================================

export type Language = 'hi' | 'en';

export const translations: Record<Language, Record<string, string>> = {
  en: {
    // Landing
    'hero.tagline': 'One profile. Any form. One click.',
    'hero.subtitle': 'Indian students waste 10-20 minutes per form filling the same info repeatedly. AutoApply fills any scholarship, job, or admission form in under 30 seconds.',
    'hero.cta': 'Get Started — It\'s Free!',
    'hero.cta_extension': 'Install Chrome Extension',
    'hero.trust': 'Your data is encrypted & never shared',

    // How it works
    'how.title': 'How it works',
    'how.step1.title': 'Create Your Profile',
    'how.step1.desc': 'Fill your details once — name, education, documents. That\'s it.',
    'how.step2.title': 'Install Extension',
    'how.step2.desc': 'Add our Chrome Extension. It detects forms on any website.',
    'how.step3.title': 'One-Click Fill',
    'how.step3.desc': 'Click "Fill Form" and review. We never auto-submit.',

    // Nav
    'nav.dashboard': 'Dashboard',
    'nav.profile': 'Profile',
    'nav.documents': 'Documents',
    'nav.scholarships': 'Scholarships',
    'nav.applications': 'Applications',
    'nav.settings': 'Settings',
    'nav.login': 'Login',
    'nav.register': 'Sign Up',
    'nav.logout': 'Logout',

    // Auth
    'auth.login.title': 'Welcome back',
    'auth.login.subtitle': 'Login to your AutoApply account',
    'auth.register.title': 'Create your account',
    'auth.register.subtitle': 'Start filling forms in one click',
    'auth.phone': 'Phone Number',
    'auth.email': 'Email Address',
    'auth.password': 'Password',
    'auth.login_btn': 'Login',
    'auth.register_btn': 'Create Account',
    'auth.or': 'or',
    'auth.no_account': 'Don\'t have an account?',
    'auth.has_account': 'Already have an account?',
    'auth.forgot': 'Forgot password?',
    'auth.otp.title': 'Verify your phone',
    'auth.otp.subtitle': 'Enter the 6-digit OTP sent to',
    'auth.otp.verify': 'Verify OTP',
    'auth.otp.resend': 'Resend OTP',

    // Dashboard
    'dashboard.greeting': 'Namaste',
    'dashboard.profile_completion': 'Profile Completion',
    'dashboard.deadline_alert': 'scholarships — deadline this week!',
    'dashboard.quick_actions': 'Quick Actions',
    'dashboard.scholarship_finder': 'Scholarship Finder',
    'dashboard.my_applications': 'My Applications',
    'dashboard.documents_vault': 'Document Vault',
    'dashboard.recent_activity': 'Recent Activity',

    // Onboarding
    'onboarding.title': 'Let\'s set up your profile',
    'onboarding.step1.title': 'What\'s your name?',
    'onboarding.step2.title': 'Where do you live?',
    'onboarding.step3.title': 'Tell us about your education',
    'onboarding.step4.title': 'Family background',
    'onboarding.step5.title': 'Upload your documents',
    'onboarding.step6.title': 'Profile complete! 🎉',
    'onboarding.next': 'Next',
    'onboarding.prev': 'Back',
    'onboarding.skip': 'Skip for now',
    'onboarding.finish': 'Go to Dashboard',

    // Profile
    'profile.title': 'Your Profile',
    'profile.personal': 'Personal Information',
    'profile.address': 'Address',
    'profile.education': 'Education',
    'profile.family': 'Family Details',
    'profile.save': 'Save Changes',
    'profile.saved': 'Saved!',

    // Documents
    'docs.title': 'Document Vault',
    'docs.upload': 'Upload Document',
    'docs.types.photo': 'Photo',
    'docs.types.signature': 'Signature',
    'docs.types.aadhaar': 'Aadhaar Card',
    'docs.types.marksheet_10th': '10th Marksheet',
    'docs.types.marksheet_12th': '12th Marksheet',
    'docs.types.degree': 'Degree Certificate',
    'docs.types.income_certificate': 'Income Certificate',
    'docs.types.caste_certificate': 'Caste Certificate',
    'docs.types.domicile_certificate': 'Domicile Certificate',
    'docs.types.other': 'Other',

    // Scholarships
    'scholarship.title': 'Scholarship Finder',
    'scholarship.eligible': 'Eligible',
    'scholarship.not_eligible': 'Not Eligible',
    'scholarship.missing_info': 'Missing Info',
    'scholarship.deadline': 'Deadline',
    'scholarship.amount': 'Amount',
    'scholarship.apply': 'Apply Now',
    'scholarship.filter.category': 'Category',
    'scholarship.filter.state': 'State',
    'scholarship.filter.search': 'Search scholarships...',

    // Common
    'common.loading': 'Loading...',
    'common.error': 'Something went wrong',
    'common.retry': 'Try again',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.save': 'Save',
    'common.close': 'Close',
  },

  hi: {
    // Landing
    'hero.tagline': 'एक प्रोफाइल। कोई भी फॉर्म। एक क्लिक में।',
    'hero.subtitle': 'भारतीय छात्र हर फॉर्म में 10-20 मिनट बर्बाद करते हैं वही जानकारी बार-बार भरते हुए। AutoApply कोई भी स्कॉलरशिप, नौकरी, या एडमिशन फॉर्म 30 सेकंड में भर देता है।',
    'hero.cta': 'अभी शुरू करो — फ्री है!',
    'hero.cta_extension': 'Chrome Extension इंस्टॉल करो',
    'hero.trust': 'आपका डेटा एन्क्रिप्टेड है और कभी शेयर नहीं किया जाता',

    // How it works
    'how.title': 'कैसे काम करता है',
    'how.step1.title': 'प्रोफाइल बनाओ',
    'how.step1.desc': 'एक बार अपनी जानकारी भरो — नाम, पढ़ाई, डॉक्युमेंट। बस।',
    'how.step2.title': 'Extension इंस्टॉल करो',
    'how.step2.desc': 'Chrome Extension जोड़ो। ये किसी भी वेबसाइट पर फॉर्म पहचान लेता है।',
    'how.step3.title': 'एक क्लिक में भरो',
    'how.step3.desc': '"Fill Form" दबाओ और रिव्यू करो। हम कभी ऑटो-सबमिट नहीं करते।',

    // Nav
    'nav.dashboard': 'डैशबोर्ड',
    'nav.profile': 'प्रोफाइल',
    'nav.documents': 'डॉक्युमेंट',
    'nav.scholarships': 'स्कॉलरशिप',
    'nav.applications': 'आवेदन',
    'nav.settings': 'सेटिंग्स',
    'nav.login': 'लॉगिन',
    'nav.register': 'साइन अप',
    'nav.logout': 'लॉगआउट',

    // Auth
    'auth.login.title': 'वापसी पर स्वागत है',
    'auth.login.subtitle': 'अपने AutoApply अकाउंट में लॉगिन करें',
    'auth.register.title': 'अकाउंट बनाएं',
    'auth.register.subtitle': 'एक क्लिक में फॉर्म भरना शुरू करें',
    'auth.phone': 'फोन नंबर',
    'auth.email': 'ईमेल',
    'auth.password': 'पासवर्ड',
    'auth.login_btn': 'लॉगिन',
    'auth.register_btn': 'अकाउंट बनाएं',
    'auth.or': 'या',
    'auth.no_account': 'अकाउंट नहीं है?',
    'auth.has_account': 'पहले से अकाउंट है?',
    'auth.forgot': 'पासवर्ड भूल गए?',
    'auth.otp.title': 'फोन वेरिफाई करें',
    'auth.otp.subtitle': 'इस नंबर पर भेजा गया 6 अंकों का OTP दर्ज करें',
    'auth.otp.verify': 'OTP वेरिफाई करें',
    'auth.otp.resend': 'OTP दोबारा भेजें',

    // Dashboard
    'dashboard.greeting': 'नमस्ते',
    'dashboard.profile_completion': 'प्रोफाइल पूर्णता',
    'dashboard.deadline_alert': 'स्कॉलरशिप — इस हफ्ते डेडलाइन!',
    'dashboard.quick_actions': 'त्वरित कार्य',
    'dashboard.scholarship_finder': 'स्कॉलरशिप खोजें',
    'dashboard.my_applications': 'मेरे आवेदन',
    'dashboard.documents_vault': 'डॉक्युमेंट वॉल्ट',
    'dashboard.recent_activity': 'हाल की गतिविधि',

    // Onboarding
    'onboarding.title': 'आपकी प्रोफाइल बनाते हैं',
    'onboarding.step1.title': 'आपका नाम क्या है?',
    'onboarding.step2.title': 'आप कहां रहते हो?',
    'onboarding.step3.title': 'अपनी पढ़ाई बताओ',
    'onboarding.step4.title': 'पारिवारिक जानकारी',
    'onboarding.step5.title': 'अपने डॉक्युमेंट अपलोड करो',
    'onboarding.step6.title': 'प्रोफाइल पूरी! 🎉',
    'onboarding.next': 'आगे',
    'onboarding.prev': 'पीछे',
    'onboarding.skip': 'अभी छोड़ो',
    'onboarding.finish': 'डैशबोर्ड पर जाओ',

    // Profile
    'profile.title': 'आपकी प्रोफाइल',
    'profile.personal': 'व्यक्तिगत जानकारी',
    'profile.address': 'पता',
    'profile.education': 'शिक्षा',
    'profile.family': 'पारिवारिक विवरण',
    'profile.save': 'बदलाव सेव करें',
    'profile.saved': 'सेव हो गया!',

    // Documents
    'docs.title': 'डॉक्युमेंट वॉल्ट',
    'docs.upload': 'डॉक्युमेंट अपलोड करें',
    'docs.types.photo': 'फोटो',
    'docs.types.signature': 'हस्ताक्षर',
    'docs.types.aadhaar': 'आधार कार्ड',
    'docs.types.marksheet_10th': '10वीं मार्कशीट',
    'docs.types.marksheet_12th': '12वीं मार्कशीट',
    'docs.types.degree': 'डिग्री प्रमाणपत्र',
    'docs.types.income_certificate': 'आय प्रमाणपत्र',
    'docs.types.caste_certificate': 'जाति प्रमाणपत्र',
    'docs.types.domicile_certificate': 'निवास प्रमाणपत्र',
    'docs.types.other': 'अन्य',

    // Scholarships
    'scholarship.title': 'स्कॉलरशिप खोजें',
    'scholarship.eligible': 'योग्य',
    'scholarship.not_eligible': 'अयोग्य',
    'scholarship.missing_info': 'जानकारी कम है',
    'scholarship.deadline': 'अंतिम तिथि',
    'scholarship.amount': 'राशि',
    'scholarship.apply': 'अभी आवेदन करें',
    'scholarship.filter.category': 'वर्ग',
    'scholarship.filter.state': 'राज्य',
    'scholarship.filter.search': 'स्कॉलरशिप खोजें...',

    // Common
    'common.loading': 'लोड हो रहा है...',
    'common.error': 'कुछ गलत हो गया',
    'common.retry': 'फिर से कोशिश करें',
    'common.cancel': 'रद्द करें',
    'common.confirm': 'पुष्टि करें',
    'common.delete': 'हटाएं',
    'common.edit': 'बदलें',
    'common.save': 'सेव करें',
    'common.close': 'बंद करें',
  },
};

/**
 * Get a translation string by key for the given language.
 */
export function t(key: string, lang: Language = 'en'): string {
  return translations[lang][key] || translations['en'][key] || key;
}
