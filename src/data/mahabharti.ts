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

export const police2022SourceRegister = [
  { unit: "SRPF गट क्र. 12, हिंगोली", district: "हिंगोली", type: "srpf", post: "सशस्त्र पोलीस शिपाई", documents: "लेखी परीक्षेसाठी 1:10 अंतिम पात्र यादी", published: "2024-07-30", status: "अधिकृत PDF सूचीमध्ये नोंद; गुण काढणे बाकी" },
  { unit: "SRPF गट क्र. 4, नागपूर", district: "नागपूर", type: "srpf", post: "सशस्त्र पोलीस शिपाई", documents: "मैदानी + लेखी तात्पुरती एकत्रित गुणवत्ता यादी", published: "2024-07-30", status: "Provisional; अंतिम आवृत्ती शोधणे बाकी" },
  { unit: "छत्रपती संभाजीनगर ग्रामीण", district: "छत्रपती संभाजीनगर", type: "district-rural", post: "पोलीस शिपाई चालक", documents: "लेखी परीक्षेसाठी 1:10 अंतिम पात्र यादी", published: "2024-07-27", status: "अधिकृत PDF सूचीमध्ये नोंद; गुण काढणे बाकी" },
  { unit: "कोल्हापूर जिल्हा पोलीस", district: "कोल्हापूर", type: "district-rural", post: "पोलीस शिपाई चालक", documents: "लेखी परीक्षेसाठी पात्र यादी + मैदानी गुणपत्रके", published: "2024-06 to 2024-07", status: "एकापेक्षा अधिक टप्पे; एकत्रित पडताळणी बाकी" },
  { unit: "SRPF गट क्र. 16, कोल्हापूर", district: "कोल्हापूर", type: "srpf", post: "सशस्त्र पोलीस शिपाई", documents: "शारीरिक चाचणी गुणपत्रके (वेगवेगळ्या तारखा)", published: "2024-07-08", status: "मैदानी टप्पा; लेखी/अंतिम यादी शोधणे बाकी" },
  { unit: "SRPF गट क्र. 15, बिरसी कॅम्प", district: "गोंदिया", type: "srpf", post: "सशस्त्र पोलीस शिपाई", documents: "प्रवर्गनिहाय 1:10 लेखी पात्र यादी; 133 जागा", published: "2024-06-26", status: "SEBC आणि EWS stage data अंशतः पडताळले" },
  { unit: "पोलीस आयुक्तालय, अमरावती शहर", district: "अमरावती", type: "city", post: "पोलीस शिपाई", documents: "लेखी परीक्षेसाठी तात्पुरती पात्र यादी", published: "2024-06-27", status: "Provisional; अंतिम यादी शोधणे बाकी" },
  { unit: "लोहमार्ग पोलीस अधीक्षक कार्यालय", district: "राज्यस्तरीय / युनिटनिहाय", type: "railway", post: "पोलीस शिपाई", documents: "मैदानी + लेखी परीक्षेचे एकत्रित गुण", published: "2024-08-06", status: "एकत्रित गुणपत्रक; अंतिम निवड/युनिट मॅपिंग बाकी" }
] as const;

export const police2022DirectLinks = [
  { unit: "SRPF गट क्र. 15, बिरसी कॅम्प", links: [{ label: "1:10 प्रवर्गनिहाय लेखी पात्र यादी (26 जून 2024)", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/fdda561ba8ef0c2e5113bae194a577e7.pdf" }] }
] as const;

export const police2024DirectLinks = [
  { unit: "SRPF गट क्र. 2, पुणे", links: [{ label: "अंतिम निवड + अंतिम प्रतीक्षा यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/bbfcc49fdd334ebd8b38999c5a74bd46.pdf" }] },
  { unit: "SRPF गट क्र. 15, बिरसी कॅम्प", links: [{ label: "अंतिम निवड यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/84e877c2dd5659a77e4089f8ba4d4ca0.pdf" }] },
  { unit: "पोलीस आयुक्तालय, नागपूर शहर", links: [
    { label: "अंतिम निवड यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/12041022ccea95b12c337ff9bf9af5e4.pdf" },
    { label: "प्रतीक्षा यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/5015fc34992f58d9ea2dd4e4acfab0b5.pdf" }
  ] },
  { unit: "SRPF गट क्र. 20, वरणगाव", links: [
    { label: "मैदानी + लेखी एकत्रित गुण", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/fbb5cb640da5d1bd374da2b63fdc97cc.pdf" },
    { label: "1:10 अंतिम पात्र यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/974d579c75019bdd3347c04a9dd5bb61.pdf" },
    { label: "तात्पुरती निवड + प्रतीक्षा यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/fe19eed7eb6e2fb89831d1bc290ea4d8.pdf" }
  ] },
  { unit: "पोलीस आयुक्तालय, नागपूर शहर — कारागृह", links: [
    { label: "शारीरिक + लेखी + NCC गुणपत्रिका", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/c3b299253d64f787d829d85bdb6916ba.pdf" },
    { label: "तात्पुरती निवड यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/0950e37f86dc85ee49ac031b21a8e25f.pdf" },
    { label: "तात्पुरती प्रतीक्षा यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/04b462bdae908fdb7ddea6bdd5675675.pdf" }
  ] },
  { unit: "SRPF गट क्र. 13, विसोरा", links: [{ label: "अंतिम निवड + अंतिम प्रतीक्षा यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/acd49e0e2e08fb37eb68d0e649519ed6.pdf" }] },
  { unit: "SRPF गट क्र. 4, नागपूर", links: [{ label: "अंतिम निवड + अंतिम प्रतीक्षा यादी", url: "https://www.mahapolice.gov.in/uploads/police_recruitment/19bfe28b1bc956b3567b7c6d65343ac7.pdf" }] }
] as const;

export const police2024SourceRegister = [
  { unit: "SRPF गट क्र. 2, पुणे", district: "पुणे", type: "srpf", documents: "अंतिम निवड यादी + अंतिम प्रतीक्षा यादी", published: "2026-06-27", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "SRPF गट क्र. 15, बिरसी कॅम्प", district: "गोंदिया", type: "srpf", documents: "अंतिम निवड यादी", published: "2026-06-15", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "पोलीस आयुक्तालय, नागपूर शहर", district: "नागपूर", type: "city", documents: "अंतिम निवड यादी + प्रतीक्षा यादी", published: "2026-05-30", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "SRPF गट क्र. 20, वरणगाव", district: "जळगाव", type: "srpf", documents: "मैदानी + लेखी एकत्रित गुण, 1:10 यादी, निवड/प्रतीक्षा याद्या", published: "2026-05", status: "एकापेक्षा अधिक आवृत्त्या; पडताळणी बाकी" },
  { unit: "पोलीस आयुक्तालय, नागपूर शहर — कारागृह", district: "नागपूर", type: "prison", documents: "लेखी गुण, शारीरिक + लेखी + NCC गुण, निवड/प्रतीक्षा याद्या", published: "2026-05-19", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "ठाणे ग्रामीण", district: "ठाणे", type: "district-rural", documents: "1:10 लेखी पात्र यादी, लेखी गुण, निवड/प्रतीक्षा याद्या", published: "2026-04 to 2026-05", status: "PDF उपलब्ध; आकडे काढणे बाकी" },
  { unit: "SRPF गट क्र. 1, पुणे", district: "पुणे", type: "srpf", documents: "मैदानी गुण, लेखी उत्तरतालिका, 1:10 पात्र यादी", published: "2026-03 to 2026-04", status: "टप्पा दस्तऐवज उपलब्ध; अंतिम गुण पडताळणे बाकी" },
  { unit: "SRPF गट क्र. 5, दौंड", district: "पुणे", type: "srpf", documents: "मैदानी गुणपत्रके + 1:10 तात्पुरती यादी", published: "2026-04-20", status: "तात्पुरती यादी; अंतिम आवृत्ती तपासणे बाकी" },
  { unit: "SRPF गट क्र. 7, दौंड", district: "पुणे", type: "srpf", documents: "दैनिक मैदानी गुणपत्रके", published: "2026-03 to 2026-04", status: "मैदानी टप्पा; लेखी/अंतिम यादी तपासणे बाकी" },
  { unit: "SRPF गट क्र. 13, विसोरा", district: "गडचिरोली", type: "srpf", documents: "मैदानी/एकत्रित गुण व उत्तरतालिका", published: "2026-04-01", status: "टप्पा दस्तऐवज उपलब्ध; अंतिम यादी पडताळणे बाकी" },
  { unit: "SRPF गट क्र. 17, चंद्रपूर", district: "चंद्रपूर", type: "srpf", documents: "मैदानी चाचणी गुणपत्रके", published: "2026-04-10", status: "मैदानी टप्पा; पुढील टप्पे तपासणे बाकी" },
  { unit: "जालना जिल्हा पोलीस", district: "जालना", type: "district-rural", documents: "लेखी परीक्षेसाठी पात्र अंतिम यादी", published: "2026-03-02", status: "अधिकृत PDF उपलब्ध; गुण काढणे बाकी" },
  { unit: "लोहमार्ग, छत्रपती संभाजीनगर", district: "छत्रपती संभाजीनगर", type: "railway", documents: "लेखी परीक्षेसाठी पात्र अंतिम यादी + तात्पुरती यादी", published: "2026-03-02", status: "अंतिम/तात्पुरती आवृत्ती तुलना बाकी" },
  { unit: "छत्रपती संभाजीनगर ग्रामीण", district: "छत्रपती संभाजीनगर", type: "district-rural", documents: "1:10 लेखी पात्र तात्पुरती यादी", published: "2026-02-26", status: "तात्पुरती; अंतिम यादी शोधणे बाकी" },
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

export const talathi2023FinalResultSources = [
  { district: "अहिल्यानगर", status: "अधिकृत सुधारित अंतिम निवड + प्रतीक्षा यादी; प्रवर्गनिहाय गुण काढले", url: "https://mahabhumi.gov.in/Mahabhumilink/Downloads/TalathiSelectionList_Revised/Ahmednagar.pdf" },
  { district: "पुणे", status: "अधिकृत अंतिम निवड यादी PDF सापडली; प्रवर्गनिहाय गुण काढणे बाकी", url: "https://mahabhumi.gov.in/Mahabhumilink/Downloads/TalathiSelectionList_Revised/Pune.pdf" }
] as const;

export const talathi2023FinalCutoffs = [
  { district: "अहिल्यानगर", category: "OPEN", vacancies: 93, cutoff: 201.77166, marksOutOf: 200, stage: "अंतिम निवड — सामान्य गुणवत्ता (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "SC", vacancies: 35, cutoff: 186.53202, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत SC प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "ST", vacancies: 12, cutoff: 183.12049, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत ST प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "VJ-A", vacancies: 8, cutoff: 179.82633, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत VJ-A प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "NT-B", vacancies: 3, cutoff: 181.77841, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत NT-B प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "NT-C", vacancies: 8, cutoff: 193.18660, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत NT-C प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "NT-D", vacancies: 5, cutoff: 193.02600, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत NT-D प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "SBC", vacancies: 4, cutoff: 194.35456, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत SBC प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "OBC", vacancies: 47, cutoff: 193.19626, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत OBC प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" },
  { district: "अहिल्यानगर", category: "EWS", vacancies: 25, cutoff: 191.62221, marksOutOf: 200, stage: "अंतिम निवड — मूलभूत EWS प्रवर्ग (समांतर आरक्षण नाही)", scoreType: "Normalized marks" }
] as const;

export const talathi2023DistrictAliases: Record<string, string> = {
  "अहमदनगर (आताचे अहिल्यानगर)": "Ahmednagar Ahilyanagar",
  "अकोला": "Akola",
  "अमरावती": "Amravati",
  "छत्रपती संभाजीनगर (तत्कालीन औरंगाबाद)": "Chhatrapati Sambhajinagar Aurangabad",
  "बीड": "Beed",
  "भंडारा": "Bhandara",
  "बुलढाणा": "Buldhana",
  "चंद्रपूर": "Chandrapur",
  "धुळे": "Dhule",
  "गडचिरोली": "Gadchiroli",
  "गोंदिया": "Gondia",
  "हिंगोली": "Hingoli",
  "जळगाव": "Jalgaon",
  "जालना": "Jalna",
  "कोल्हापूर": "Kolhapur",
  "लातूर": "Latur",
  "मुंबई शहर": "Mumbai City",
  "मुंबई उपनगर": "Mumbai Suburban",
  "नागपूर": "Nagpur",
  "नांदेड": "Nanded",
  "नंदुरबार": "Nandurbar",
  "नाशिक": "Nashik",
  "धाराशिव (तत्कालीन उस्मानाबाद)": "Dharashiv Osmanabad",
  "पालघर": "Palghar",
  "परभणी": "Parbhani",
  "पुणे": "Pune",
  "रायगड": "Raigad",
  "रत्नागिरी": "Ratnagiri",
  "सांगली": "Sangli",
  "सातारा": "Satara",
  "सिंधुदुर्ग": "Sindhudurg",
  "सोलापूर": "Solapur",
  "ठाणे": "Thane",
  "वर्धा": "Wardha",
  "वाशिम": "Washim",
  "यवतमाळ": "Yavatmal"
};

export const mpscGroupBSourceRegister = [
  { post: "पोलीस उपनिरीक्षक (PSI)", documents: "मुख्य परीक्षा, शारीरिक चाचणी, अंतिम गुणवत्ता व निवड यादी — दोन चक्रांसाठी अधिकृत PDF शोधणे", published: "चक्र / तारीख पडताळणी बाकी", status: "MPSC अधिकृत निकाल विभाग ओळखला; विशिष्ट PDF व गुण अद्याप पडताळलेले नाहीत" },
  { post: "राज्य कर निरीक्षक (STI)", documents: "मुख्य परीक्षा, गुणवत्ता व अंतिम निवड यादी — दोन चक्रांसाठी अधिकृत PDF शोधणे", published: "चक्र / तारीख पडताळणी बाकी", status: "MPSC अधिकृत निकाल विभाग ओळखला; विशिष्ट PDF व गुण अद्याप पडताळलेले नाहीत" },
  { post: "सहायक कक्ष अधिकारी (ASO)", documents: "मुख्य परीक्षा, गुणवत्ता व अंतिम निवड यादी — दोन चक्रांसाठी अधिकृत PDF शोधणे", published: "चक्र / तारीख पडताळणी बाकी", status: "MPSC अधिकृत निकाल विभाग ओळखला; विशिष्ट PDF व गुण अद्याप पडताळलेले नाहीत" }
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
