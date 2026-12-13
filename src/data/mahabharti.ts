export type RecruitmentUnitType = "district-rural" | "city" | "srpf" | "railway" | "prison" | "other";

export interface VerifiedCutoffRecord {
  cycle: string;
  post: string;
  unit: string;
  unitType: RecruitmentUnitType;
  district: string;
  stage: string;
  category: string;
  parallelReservation: string;
  cutoff: number;
  marksOutOf: number;
  vacancies: number | null;
  sourceTitle: string;
  sourceUrl: string;
  publishedOn: string;
  status: "verified";
  interpretation: string;
}

export const districts = [
  "अहिल्यानगर", "अकोला", "अमरावती", "छत्रपती संभाजीनगर", "बीड", "भंडारा",
  "बुलढाणा", "चंद्रपूर", "धुळे", "गडचिरोली", "गोंदिया", "हिंगोली",
  "जळगाव", "जालना", "कोल्हापूर", "लातूर", "मुंबई शहर", "मुंबई उपनगर",
  "नागपूर", "नांदेड", "नंदुरबार", "नाशिक", "धाराशिव", "पालघर",
  "परभणी", "पुणे", "रायगड", "रत्नागिरी", "सांगली", "सातारा",
  "सिंधुदुर्ग", "सोलापूर", "ठाणे", "वर्धा", "वाशिम", "यवतमाळ"
] as const;

export const policePostTypes = [
  "पोलीस शिपाई",
  "पोलीस शिपाई चालक",
  "बँड्समन पोलीस शिपाई",
  "SRPF सशस्त्र पोलीस शिपाई",
  "कारागृह पोलीस शिपाई",
  "कारागृह पोलीस चालक"
] as const;

export const verifiedCutoffs: VerifiedCutoffRecord[] = [
  {
    cycle: "2022-23",
    post: "SRPF सशस्त्र पोलीस शिपाई",
    unit: "SRPF गट क्र. 15, बिरसी कॅम्प",
    unitType: "srpf",
    district: "गोंदिया",
    stage: "मैदानी चाचणी → लेखी परीक्षेसाठी 1:10 पात्रता",
    category: "SEBC",
    parallelReservation: "नाही (सामान्य SEBC नोंद)",
    cutoff: 86,
    marksOutOf: 100,
    vacancies: 133,
    sourceTitle: "पोलीस भरती 2022-23 — लेखी परीक्षेसाठी पात्र उमेदवारांची प्रवर्गनिहाय निवड यादी",
    sourceUrl: "https://www.mahapolice.gov.in/uploads/police_recruitment/fdda561ba8ef0c2e5113bae194a577e7.pdf",
    publishedOn: "2024-06-26",
    status: "verified",
    interpretation: "अधिकृत 1:10 यादीतील SEBC विभागात समांतर आरक्षण नसलेल्या नोंदींचा शेवटचा प्रकाशित मैदानी गुण. Home Guard / Project Affected / Sportsman नोंदी वेगळ्या समांतर आरक्षणात मोजल्या आहेत. हा अंतिम निवड कटऑफ नाही."
  },
  {
    cycle: "2022-23",
    post: "SRPF सशस्त्र पोलीस शिपाई",
    unit: "SRPF गट क्र. 15, बिरसी कॅम्प",
    unitType: "srpf",
    district: "गोंदिया",
    stage: "मैदानी चाचणी → लेखी परीक्षेसाठी 1:10 पात्रता",
    category: "EWS",
    parallelReservation: "नाही",
    cutoff: 54,
    marksOutOf: 100,
    vacancies: 133,
    sourceTitle: "पोलीस भरती 2022-23 — लेखी परीक्षेसाठी पात्र उमेदवारांची प्रवर्गनिहाय निवड यादी",
    sourceUrl: "https://www.mahapolice.gov.in/uploads/police_recruitment/fdda561ba8ef0c2e5113bae194a577e7.pdf",
    publishedOn: "2024-06-26",
    status: "verified",
    interpretation: "अधिकृत 1:10 यादीतील EWS विभागातील शेवटचा प्रकाशित मैदानी गुण (समांतर आरक्षण नोंद नाही). हा अंतिम निवड कटऑफ नाही."
  }
];

export const police2024SourceRegister = [
  { unit: "SRPF गट क्र. 2, पुणे", district: "पुणे", type: "srpf", documents: "अंतिम निवड यादी + अंतिम प्रतीक्षा यादी", published: "2026-06-27", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "SRPF गट क्र. 15, बिरसी कॅम्प", district: "गोंदिया", type: "srpf", documents: "अंतिम निवड यादी", published: "2026-06-15", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "पोलीस आयुक्तालय, नागपूर शहर", district: "नागपूर", type: "city", documents: "अंतिम निवड यादी + प्रतीक्षा यादी", published: "2026-05-30", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "SRPF गट क्र. 20, वरणगाव", district: "जळगाव", type: "srpf", documents: "मैदानी + लेखी एकत्रित गुण, 1:10 यादी, निवड/प्रतीक्षा याद्या", published: "2026-05", status: "एकापेक्षा अधिक आवृत्त्या; पडताळणी बाकी" },
  { unit: "पोलीस आयुक्तालय, नागपूर शहर — कारागृह", district: "नागपूर", type: "prison", documents: "लेखी गुण, शारीरिक + लेखी + NCC गुण, निवड/प्रतीक्षा याद्या", published: "2026-05-19", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "ठाणे ग्रामीण", district: "ठाणे", type: "district-rural", documents: "1:10 लेखी पात्र यादी, लेखी गुण, निवड/प्रतीक्षा याद्या", published: "2026-04 to 2026-05", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "SRPF गट क्र. 4, नागपूर", district: "नागपूर", type: "srpf", documents: "अंतिम निवड यादी + अंतिम प्रतीक्षा यादी", published: "2026-05-08", status: "PDF उपलब्ध; आकडे काढणे बाकी" }
] as const;


export const talathi2023DistrictApplications = [
  { district: "अहमदनगर (आताचे अहिल्यानगर)", applications: 61633 },
  { district: "अकोला", applications: 6404 },
  { district: "अमरावती", applications: 9240 },
  { district: "छत्रपती संभाजीनगर (तत्कालीन औरंगाबाद)", applications: 32084 },
  { district: "बीड", applications: 48772 },
  { district: "भंडारा", applications: 12230 },
  { district: "बुलढाणा", applications: 9809 },
  { district: "चंद्रपूर", applications: 56930 },
  { district: "धुळे", applications: 31930 },
  { district: "गडचिरोली", applications: 9020 },
  { district: "गोंदिया", applications: 9330 },
  { district: "हिंगोली", applications: 13400 },
  { district: "जळगाव", applications: 48336 },
  { district: "जालना", applications: 17886 },
  { district: "कोल्हापूर", applications: 11843 },
  { district: "लातूर", applications: 8031 },
  { district: "मुंबई शहर", applications: 3793 },
  { district: "मुंबई उपनगर", applications: 7689 },
  { district: "नागपूर", applications: 57872 },
  { district: "नांदेड", applications: 18170 },
  { district: "नंदुरबार", applications: 11123 },
  { district: "नाशिक", applications: 68038 },
  { district: "धाराशिव (तत्कालीन उस्मानाबाद)", applications: 19666 },
  { district: "पालघर", applications: 13238 },
  { district: "परभणी", applications: 21433 },
  { district: "पुणे", applications: 114684 },
  { district: "रायगड", applications: 100537 },
  { district: "रत्नागिरी", applications: 36817 },
  { district: "सांगली", applications: 19306 },
  { district: "सातारा", applications: 30436 },
  { district: "सिंधुदुर्ग", applications: 27076 },
  { district: "सोलापूर", applications: 58977 },
  { district: "ठाणे", applications: 12129 },
  { district: "वर्धा", applications: 9927 },
  { district: "वाशिम", applications: 2636 },
  { district: "यवतमाळ", applications: 21288 }
] as const;

export const mpscGroupB2024SourceRegister = [
  { post: "पोलीस उपनिरीक्षक (PSI)", documents: "निकाल + सर्वसाधारण गुणवत्ता यादी", published: "2025-09", status: "अधिकृत यादी उपलब्ध; प्रवर्गनिहाय गुण काढणे बाकी" },
  { post: "राज्य कर निरीक्षक (STI)", documents: "सर्वसाधारण गुणवत्ता यादी + तात्पुरती निवड यादी", published: "2025-09", status: "अधिकृत यादी उपलब्ध; प्रवर्गनिहाय गुण काढणे बाकी" },
  { post: "सहायक कक्ष अधिकारी (ASO)", documents: "तात्पुरती निवड यादी", published: "2025-09", status: "अधिकृत यादी उपलब्ध; प्रवर्गनिहाय गुण काढणे बाकी" }
] as const;

export const talathi2023Summary = {
  applications: 1041713,
  appeared: 864960,
  sessions: 57,
  examStart: "2023-08-17",
  examEnd: "2023-09-14",
  districts: 36,
  scoreNote: "गुण सामान्यीकरण (normalization) पद्धतीने प्रसिद्ध झाले; raw marks आणि normalized marks एकत्र करू नयेत."
};
