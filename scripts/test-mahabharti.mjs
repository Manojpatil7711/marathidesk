import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  districts,
  policePostTypes,
  verifiedCutoffs,
  srpfGroup8Cutoffs,
  police2022SourceRegister,
  police2024SourceRegister,
  police2022DirectLinks,
  police2024DirectLinks,
  talathi2023Summary,
  talathi2023DistrictApplications,
  talathi2023DistrictAliases,
  talathi2023FinalCutoffs,
  talathi2023FinalResultSources,
  mpscGroupBSourceRegister,
  policeCountCoverage
} from "../src/data/mahabharti.ts";

const unique = (values) => new Set(values).size === values.length;

assert.equal(districts.length, 36, "Maharashtra district reference must contain 36 entries.");
assert.ok(unique(districts), "District reference contains duplicates.");
assert.ok(policePostTypes.length >= 5, "Core Police post coverage is incomplete.");
assert.ok(policePostTypes.includes("पोलीस शिपाई चालक"), "Police driver recruitment must be included in the post taxonomy.");

assert.equal(talathi2023DistrictApplications.length, 36, "Talathi district data must contain all 36 districts.");
assert.equal(Object.keys(talathi2023DistrictAliases).length, 36, "Bilingual district search aliases must cover all districts.");
assert.equal(talathi2023FinalCutoffs.length, 10, "Ahilyanagar final category cutoff rows are incomplete.");
assert.equal(talathi2023FinalCutoffs.reduce((sum, row) => sum + row.vacancies, 0), 240, "Ahilyanagar category vacancy total does not reconcile.");
assert.ok(talathi2023FinalCutoffs.every((row) => row.cutoff > 0 && row.scoreType === "Normalized marks"), "Talathi final cutoffs must be positive normalized scores.");
for (const row of talathi2023FinalCutoffs) assert.ok(!Object.keys(row).some((key) => /candidate|name|dob|application.?number|participant|roll/i.test(key)), "Talathi aggregate dataset must not contain candidate personal data.");
assert.ok(talathi2023FinalResultSources.every((row) => row.url.startsWith("https://mahabhumi.gov.in/")), "Talathi result source links must be official Mahabhumi PDFs.");
assert.ok(unique(talathi2023DistrictApplications.map((row) => row.district)), "Talathi district rows contain duplicates.");
const talathiApplicationTotal = talathi2023DistrictApplications.reduce((sum, row) => sum + row.applications, 0);
assert.equal(talathiApplicationTotal, talathi2023Summary.applications, "Talathi district application counts do not match the official statewide total.");
assert.equal(talathi2023Summary.districts, 36);
assert.equal(talathi2023Summary.applications, 1041713, "Talathi official application total changed unexpectedly.");
assert.equal(talathi2023Summary.appeared, 864960, "Talathi official appeared total changed unexpectedly.");
assert.ok(talathi2023Summary.countSourceUrl.startsWith("https://mahabhumi.gov.in/"), "Talathi counts must cite the official press note.");
assert.ok(talathi2023Summary.countScope.includes("जिल्हानिहाय"), "Talathi attendance scope must explain that district-wise attendance is unavailable.");
assert.equal(policeCountCoverage.checkedOn, "2026-12-14");
assert.ok(policeCountCoverage.sourceUrl === "https://www.mahapolice.gov.in/police-recruitment.php", "Police count audit must link to the official recruitment archive.");
assert.ok(policeCountCoverage.status.includes("उपस्थितीचा एकत्रित आकडा नाही") && policeCountCoverage.status.includes("5,465 आकडा अर्जसंख्या किंवा उपस्थिती नाही"), "Unavailable police counts and the separate historical written-eligible count must be transparently disclosed.");
assert.ok([...verifiedCutoffs, ...srpfGroup8Cutoffs].every((row) => row.applicationCount == null && row.appearedCount == null), "Do not inject unsourced police application or attendance figures.");
assert.ok(talathi2023Summary.appeared <= talathi2023Summary.applications, "Talathi appeared count cannot exceed applications.");

assert.ok(verifiedCutoffs.length > 0, "At least one fully verified stage record is required.");
assert.ok(verifiedCutoffs.every((row) => Boolean(row && row.district && row.unit)), "Every verified cutoff row must have a district and unit; no empty array slots are allowed.");
assert.ok(verifiedCutoffs.every(Boolean) && srpfGroup8Cutoffs.every(Boolean), "Verified cutoff arrays must not contain empty entries.");
assert.ok([...verifiedCutoffs, ...srpfGroup8Cutoffs].every((row) => typeof row.district === "string" && row.district.length > 0), "Every cutoff record must include a district to keep filters render-safe.");
for (const record of verifiedCutoffs) {
  assert.ok(record.cycle && record.post && record.unit && record.stage && record.category, "Verified cutoff record is missing its identity or stage labels.");
  assert.ok(Number.isFinite(record.cutoff) && record.cutoff >= 0 && record.cutoff <= record.marksOutOf, "Cutoff must be within its declared marks scale.");
  assert.ok(record.marksOutOf > 0, "Marks scale must be positive.");
  assert.equal(record.status, "verified", "Only verified records may appear in the verified cutoff table.");
  assert.ok(record.sourceUrl.startsWith("https://"), "Every verified record must cite an HTTPS source.");
  assert.ok(record.sourceUrl.includes("mahapolice.gov.in"), "Police cutoff source must be on the official Maharashtra Police domain.");
  assert.ok(!Object.keys(record).some((key) => /candidate|name|dob|application.?number|chest|roll/i.test(key)), "Candidate personal data must never enter the public dataset.");
  if (record.applicationCount != null) {
    assert.ok(Number.isInteger(record.applicationCount) && record.applicationCount >= 0, "Application counts must be non-negative whole numbers.");
  }
  if (record.appearedCount != null) {
    assert.ok(Number.isInteger(record.appearedCount) && record.appearedCount >= 0, "Appeared counts must be non-negative whole numbers.");
  }
  if (record.applicationCount != null && record.appearedCount != null) {
    assert.ok(record.appearedCount <= record.applicationCount, "Appeared candidates cannot exceed applications.");
  }
  if (record.physicalMerit != null) {
    assert.ok(Number.isFinite(record.physicalMerit) && record.physicalMerit >= 0, "Physical merit must be a non-negative numeric score.");
    assert.ok(Number.isFinite(record.physicalMarksOutOf) && record.physicalMarksOutOf > 0 && record.physicalMerit <= record.physicalMarksOutOf, "Physical merit must fit its separately declared marks scale.");
  }
  if (record.finalMerit != null) {
    assert.ok(Number.isFinite(record.finalMerit) && record.finalMerit >= 0, "Final merit must be a non-negative numeric score.");
    assert.ok(Number.isFinite(record.finalMarksOutOf) && record.finalMarksOutOf > 0 && record.finalMerit <= record.finalMarksOutOf, "Final merit must fit its separately declared marks scale.");
  }
}

assert.equal(srpfGroup8Cutoffs.length, 60, "SRPF Group 8 parallel-reservation cutoff coverage is incomplete.");
for (const row of srpfGroup8Cutoffs) {
  assert.equal(row.unit, "SRPF गट क्र. 8, मुंबई");
  assert.equal(row.cycle, "2022-23");
  assert.equal(row.marksOutOf, 100);
  assert.ok(row.cutoff > 0 && row.cutoff <= 100);
  assert.equal(row.sourceUrl, "https://www.mahapolice.gov.in/uploads/police_recruitment/b5a2503e7e80797b9aac65f08a2b1e89.pdf");
  assert.ok(!Object.keys(row).some((key) => /candidate|name|dob|application.?number|chest|roll/i.test(key)), "SRPF Group 8 aggregate data must not contain candidate PII.");
}
assert.ok(police2022SourceRegister.some((row) => row.unit === "SRPF गट क्र. 8, मुंबई"), "SRPF Group 8 must appear in the 2022-23 source register.");
assert.ok(police2022SourceRegister.some((row) => row.unit === "भंडारा जिल्हा पोलीस" && row.post === "पोलीस शिपाई चालक" && row.status.includes("वर्ष-विसंगती")), "Bhandara driver recruitment must be tracked with its official year discrepancy.");
assert.ok(police2022SourceRegister.some((row) => row.unit === "कोल्हापूर जिल्हा पोलीस" && row.post === "पोलीस शिपाई चालक" && row.documents.includes("59 पदे") && row.documents.includes("1:15") && row.documents.includes("1:10") && row.status.includes("कौशल्य चाचणी ही केवळ पात्रता") && row.status.includes("1:15 हा वापरकर्त्याने दिलेला") && row.status.includes("प्राथमिक अधिकृत आदेश अजून cross-check बाकी") && row.status.includes("अंतिम लेखी गुण किंवा अंतिम मेरिट नाहीत")), "Kolhapur driver stage ratios must distinguish user-supplied 1:15 from officially confirmed 1:10 skill-test eligibility and final merit.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "कोल्हापूर जिल्हा पोलीस" && row.links.some((link) => link.url.endsWith("e1a3d4a8820456bafcf2301d0e6057a9.pdf")) && row.links.some((link) => link.url.endsWith("a2eab7306f69b9c38619c293a76a627c.pdf"))), "Kolhapur official physical/skill and 1:10 qualified-list PDFs are missing.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "भंडारा जिल्हा पोलीस" && row.links.some((link) => link.url.endsWith("72682da3cbdf455bb78f830b38f99fc0.pdf"))), "Bhandara driver final selection PDF is missing.");
assert.ok(police2022SourceRegister.some((row) => row.unit === "पोलीस आयुक्तालय, नागपूर शहर" && row.post === "पोलीस शिपाई चालक" && row.status.includes("कौशल्य चाचणी")), "Nagpur city driver skill-test source must be tracked separately from final merit.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "SRPF गट क्र. 8, मुंबई" && row.links.length >= 3), "SRPF Group 8 official stage/result PDF links are incomplete.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "SRPF गट क्र. 12, हिंगोली" && row.links.some((link) => link.url.includes("d67dc2ed0b5a0f6af8b34cde049787b6.pdf"))), "SRPF Group 12 official 1:10 PDF link is missing.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "SRPF गट क्र. 12, हिंगोली" && row.links.some((link) => link.url.endsWith("f3b6f5acf4c4cbcaa41ee6fcdc8c35b0.pdf") && link.label.includes("तात्पुरती") && link.label.includes("अंतिम निवड नाही"))), "SRPF Group 12 provisional selection/waiting list must be linked and clearly labelled provisional.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "SRPF गट क्र. 12, हिंगोली" && row.links.some((link) => link.url.endsWith("4d1e895a3ca8c10d258bebdb09ba2e8b.pdf") && link.label.includes("अंतिम निवड यादी") && link.label.includes("अंतिम प्रतीक्षा यादी"))), "SRPF Group 12 final selection and final waiting list PDF must be linked separately from the 1:10 eligibility PDF.");
assert.ok(police2022SourceRegister.some((row) => row.unit === "SRPF गट क्र. 12, हिंगोली" && row.status.includes("अधिकृत Final Selection List") && row.status.includes("अंतिम एकत्रित गुण extraction बाकी")), "SRPF Group 12 final merit extraction must remain marked pending until its separate final list is processed.");
assert.equal(policeCountCoverage.unitCounts.find((row) => row.unit === "SRPF गट क्र. 12, हिंगोली")?.applications, 21307, "SRPF Group 12 official application count must be recorded.");
assert.equal(policeCountCoverage.unitCounts.find((row) => row.unit === "SRPF गट क्र. 12, हिंगोली")?.appeared, null, "SRPF Group 12 attendance must remain unavailable when the official letter does not state it.");
assert.equal(policeCountCoverage.unitCounts.find((row) => row.unit === "SRPF गट क्र. 7, दौंड")?.writtenEligibleCount, 5465, "Daund 1:10 initial written-eligible count must be stored separately from applications and attendance.");
assert.equal(policeCountCoverage.unitCounts.find((row) => row.unit === "SRPF गट क्र. 7, दौंड")?.applications, null, "Daund applications must remain unavailable when not stated in the official cutoff PDF.");


assert.ok(police2022SourceRegister.some((row) => row.unit === "SRPF गट क्र. 12, हिंगोली" && row.status.includes("48 aggregate rows") && row.status.includes("तात्पुरती") && row.status.includes("अंतिम एकत्रित गुण extraction बाकी")), "SRPF Group 12 must distinguish the verified 1:10 matrix from provisional selection and pending final merit extraction.");
const hingoliCutoffs = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 12, हिंगोली");
assert.equal(hingoliCutoffs.length, 48, "SRPF Group 12 must contain all 48 non-empty category/parallel-reservation cutoff cells.");
assert.ok(hingoliCutoffs.every((row) => row.stage.includes("1:10") && row.marksOutOf === 100 && row.vacancies === 222 && row.sourceUrl.endsWith("d67dc2ed0b5a0f6af8b34cde049787b6.pdf") && row.interpretation.includes("अंतिम निवड मेरिट नाहीत")), "SRPF Group 12 values must remain clearly labelled as physical marks for 1:10 written eligibility.");
assert.equal(hingoliCutoffs.find((row) => row.category === "SC" && row.parallelReservation === "सर्वसाधारण")?.cutoff, 11, "SRPF Group 12 SC General cutoff must match the official matrix.");
assert.equal(hingoliCutoffs.find((row) => row.category === "SBC" && row.parallelReservation === "सर्वसाधारण")?.cutoff, 88, "SRPF Group 12 SBC General cutoff must match the official matrix.");
assert.equal(hingoliCutoffs.find((row) => row.category === "OPEN" && row.parallelReservation === "अनाथ")?.cutoff, 62, "SRPF Group 12 Orphan OPEN cutoff must match the official matrix.");
const expectedHingoliMatrix = [{"category":"SC","parallelReservation":"सर्वसाधारण","cutoff":11},{"category":"ST","parallelReservation":"सर्वसाधारण","cutoff":13},{"category":"VJ-A","parallelReservation":"सर्वसाधारण","cutoff":15},{"category":"NT-B","parallelReservation":"सर्वसाधारण","cutoff":11},{"category":"NT-C","parallelReservation":"सर्वसाधारण","cutoff":13},{"category":"NT-D","parallelReservation":"सर्वसाधारण","cutoff":13},{"category":"SBC","parallelReservation":"सर्वसाधारण","cutoff":88},{"category":"OBC","parallelReservation":"सर्वसाधारण","cutoff":11},{"category":"EWS","parallelReservation":"सर्वसाधारण","cutoff":51},{"category":"SEBC","parallelReservation":"सर्वसाधारण","cutoff":13},{"category":"OPEN","parallelReservation":"सर्वसाधारण","cutoff":17},{"category":"SC","parallelReservation":"खेळाडू","cutoff":66},{"category":"NT-B","parallelReservation":"खेळाडू","cutoff":11},{"category":"NT-C","parallelReservation":"खेळाडू","cutoff":63},{"category":"OBC","parallelReservation":"खेळाडू","cutoff":66},{"category":"EWS","parallelReservation":"खेळाडू","cutoff":68},{"category":"SEBC","parallelReservation":"खेळाडू","cutoff":75},{"category":"OPEN","parallelReservation":"खेळाडू","cutoff":15},{"category":"SC","parallelReservation":"प्रकल्पग्रस्त","cutoff":55},{"category":"NT-B","parallelReservation":"प्रकल्पग्रस्त","cutoff":11},{"category":"NT-C","parallelReservation":"प्रकल्पग्रस्त","cutoff":13},{"category":"OBC","parallelReservation":"प्रकल्पग्रस्त","cutoff":51},{"category":"EWS","parallelReservation":"प्रकल्पग्रस्त","cutoff":60},{"category":"SEBC","parallelReservation":"प्रकल्पग्रस्त","cutoff":57},{"category":"OPEN","parallelReservation":"प्रकल्पग्रस्त","cutoff":15},{"category":"SC","parallelReservation":"भूकंपग्रस्त","cutoff":67},{"category":"OBC","parallelReservation":"भूकंपग्रस्त","cutoff":74},{"category":"OPEN","parallelReservation":"भूकंपग्रस्त","cutoff":13},{"category":"SC","parallelReservation":"माजी सैनिक","cutoff":60},{"category":"VJ-A","parallelReservation":"माजी सैनिक","cutoff":61},{"category":"NT-C","parallelReservation":"माजी सैनिक","cutoff":78},{"category":"OBC","parallelReservation":"माजी सैनिक","cutoff":66},{"category":"SEBC","parallelReservation":"माजी सैनिक","cutoff":50},{"category":"OPEN","parallelReservation":"माजी सैनिक","cutoff":13},{"category":"OPEN","parallelReservation":"अंशकालीन पदवीधर","cutoff":11},{"category":"SC","parallelReservation":"पोलीस पाल्य","cutoff":50},{"category":"NT-C","parallelReservation":"पोलीस पाल्य","cutoff":76},{"category":"OBC","parallelReservation":"पोलीस पाल्य","cutoff":72},{"category":"SEBC","parallelReservation":"पोलीस पाल्य","cutoff":46},{"category":"OPEN","parallelReservation":"पोलीस पाल्य","cutoff":12},{"category":"SC","parallelReservation":"गृहसहायक दल","cutoff":76},{"category":"NT-B","parallelReservation":"गृहसहायक दल","cutoff":10},{"category":"NT-C","parallelReservation":"गृहसहायक दल","cutoff":11},{"category":"OBC","parallelReservation":"गृहसहायक दल","cutoff":50},{"category":"EWS","parallelReservation":"गृहसहायक दल","cutoff":73},{"category":"SEBC","parallelReservation":"गृहसहायक दल","cutoff":50},{"category":"OPEN","parallelReservation":"गृहसहायक दल","cutoff":15},{"category":"OPEN","parallelReservation":"अनाथ","cutoff":62}];
assert.deepEqual(hingoliCutoffs.map(({ category, parallelReservation, cutoff }) => ({ category, parallelReservation, cutoff })), expectedHingoliMatrix, "All 48 SRPF Group 12 cutoffs must match the complete official category/parallel-reservation matrix.");
const nagpurRuralCutoffs = verifiedCutoffs.filter((row) => row.unit === "नागपूर जिल्हा (ग्रामीण) पोलीस");
assert.equal(nagpurRuralCutoffs.length, 50, "Nagpur Rural final selection matrix must contain 50 non-empty category/parallel cutoff cells.");
assert.ok(nagpurRuralCutoffs.every((row) => row.stage.includes("अंतिम निवड") && row.finalMerit === row.cutoff && row.marksOutOf === 155 && row.sourceUrl.endsWith("efdfdc4b45624ae928a7f906755ed91d.pdf")), "Nagpur Rural cutoffs must remain labelled as final combined marks from the official selection list.");
assert.equal(nagpurRuralCutoffs.find((row) => row.category === "OPEN" && row.parallelReservation === "सर्वसाधारण")?.cutoff, 132, "Nagpur Rural OPEN general final marks must match the official matrix.");
assert.equal(nagpurRuralCutoffs.find((row) => row.category === "FWS" && row.parallelReservation === "महिला आरक्षण")?.cutoff, 79, "Nagpur Rural FWS/EWS label must retain the official PDF header value.");
assert.ok(police2022SourceRegister.some((row) => row.unit === "नागपूर जिल्हा (ग्रामीण) पोलीस" && row.status.includes("50") && row.status.includes("FWS") && row.status.includes("EWS")), "Nagpur Rural source register must disclose the PDF category label discrepancy.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "नागपूर जिल्हा (ग्रामीण) पोलीस" && row.links.some((link) => link.url.endsWith("efdfdc4b45624ae928a7f906755ed91d.pdf"))), "Nagpur Rural official final selection PDF link is missing.");
assert.ok(police2022SourceRegister.some((row) => row.unit === "अमरावती ग्रामीण पोलीस" && row.status.includes("Provisional Selection/Waiting List") && row.status.includes("155") && row.status.includes("अंतिम निवड मेरिट नाहीत")), "Amravati Rural cutoff source must remain provisional, with its 155-point scale, not final merit.");
assert.ok(police2022DirectLinks.some((row) => row.unit === "अमरावती ग्रामीण पोलीस" && row.links.some((link) => link.url.includes("e6321f78247e22d5d740acf23d993ae7.pdf"))), "Amravati Rural official cutoff source link is missing.");
for (const [label, rows] of [["Police 2022-23", police2022SourceRegister], ["Police 2024-25", police2024SourceRegister]]) {
  assert.ok(rows.length > 0, label + " source register is empty.");
  assert.ok(unique(rows.map((row) => row.unit)), label + " source register contains duplicate units.");
}
assert.ok(mpscGroupBSourceRegister.some((row) => row.post.includes("PSI")));
assert.ok(mpscGroupBSourceRegister.some((row) => row.post.includes("STI")));
assert.ok(mpscGroupBSourceRegister.some((row) => row.post.includes("ASO")));
assert.ok(mpscGroupBSourceRegister.every((row) => Array.isArray(row.links) && row.links.length > 0), "PSI/STI/ASO source cards must expose official result links.");
assert.ok(mpscGroupBSourceRegister.find((row) => row.post.includes("PSI")).links.some((link) => link.url.includes("results_final_recomm_list")), "PSI final result source link is missing.");
const stiSource = mpscGroupBSourceRegister.find((row) => row.post.includes("STI"));
assert.ok(stiSource.links.some((link) => link.url.endsWith("/8854")) && stiSource.links.some((link) => link.url.endsWith("/8855")) && stiSource.links.some((link) => link.url.endsWith("/8856")), "STI 2023 original final merit/recommendation PDFs are missing.");
assert.ok(stiSource.links.some((link) => link.url.endsWith("/9034")) && stiSource.links.some((link) => link.url.endsWith("/9037")), "STI revised official PDF package 9034–9037 is incomplete.");
const psiSource = mpscGroupBSourceRegister.find((row) => row.post.includes("PSI"));
assert.ok(psiSource.links.some((link) => link.url.endsWith("/9005")) && psiSource.links.some((link) => link.url.endsWith("/9006")), "PSI 2023 official result PDFs 9005–9006 are missing.");
assert.ok(psiSource.links.some((link) => link.url.includes("results_recomm_waiting_list/16")), "PSI 2022 waiting-list recommendation source is missing.");
assert.ok(psiSource.status.includes("24 मार्च") && psiSource.status.includes("11 एप्रिल 2025"), "PSI 2022 waiting-list recommendation stages must be dated.");
assert.ok(stiSource.status.includes("प्रतीक्षा यादीतून शिफारस टप्पा जुलै 2025"), "STI waiting-list recommendation stage must be recorded.");
const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const workflow = readFileSync(new URL("../.github/workflows/build.yml", import.meta.url), "utf8");
assert.ok(packageJson.dependencies.astro === "7.5.1", "Astro must remain on the patched 7.5.1 line.");
assert.equal(packageJson.overrides?.["css-what"], "8.1.0", "Transitive css-what override must stay on patched 8.1.0.");
assert.ok(workflow.includes("node-version: \"22.23.4\"") && workflow.includes("npm audit --audit-level=moderate"), "CI must use Astro-compatible Node and fail on moderate/high/critical dependency advisories.");
const asoSource = mpscGroupBSourceRegister.find((row) => row.post.includes("ASO"));
assert.ok(asoSource.status.includes("19 ऑगस्ट 2024") && asoSource.status.includes("टप्पा 1") && asoSource.status.includes("टप्पा 3"), "ASO final-result notice and waiting-list stages 1/3 must be recorded.");
assert.ok(asoSource.links.some((link) => link.url.includes("results_recomm_waiting_list/16")), "ASO waiting-list recommendation source is missing.");
assert.ok(["8820", "8821", "8822", "9004", "9103", "9104", "9105"].every((id) => asoSource.links.some((link) => link.url.endsWith("/" + id))), "ASO 2023 official/revised provisional PDF sources are incomplete.");
assert.ok(police2024SourceRegister.find((row) => row.unit.includes("नागपूर शहर") && row.type === "city").status.includes("30 मे 2026"), "Nagpur City final selection and waiting-list stage must be recorded.");
assert.ok(police2024SourceRegister.find((row) => row.unit.includes("नागपूर शहर") && row.type === "city").status.includes("11 सामाजिक प्रवर्गांच्या GEN"), "Nagpur City general-category final merit extraction must be recorded.");
assert.ok(police2024SourceRegister.find((row) => row.unit.includes("नागपूर शहर") && row.type === "city").status.includes("14 समांतर आरक्षण aggregate rows") && police2024SourceRegister.find((row) => row.unit.includes("नागपूर शहर") && row.type === "city").status.includes("उर्वरित 9 सामाजिक प्रवर्ग"), "Nagpur City partial parallel-reservation extraction coverage must be recorded accurately.");
assert.ok(police2024SourceRegister.find((row) => row.unit.includes("कारागृह")).status.includes("तात्पुरती यादीला अंतिम निवड समजू नये"), "Nagpur prison provisional selection must not be labelled final.");
assert.ok(["9034", "9035", "9036", "9037"].every((id) => stiSource.links.some((link) => link.url.endsWith("/" + id))), "STI revised-result official PDF package 9034–9037 is incomplete.");
assert.ok(!stiSource.links.some((link) => link.url.endsWith("/9033")), "PDF 9033 must not be mislabelled as STI; official MPSC channel maps STI revised result to PDFs 9034–9037.");
assert.ok(mpscGroupBSourceRegister.find((row) => row.post.includes("ASO")).links.some((link) => link.url.includes("provisional_selection_list")), "ASO provisional selection source is missing.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 2, पुणे" && row.documents.includes("27 जून अंतिम निवड/अंतिम प्रतीक्षा यादी") && row.status.includes("27 जूनची नवीनतम अंतिम निवड/अंतिम प्रतीक्षा यादी") && row.status.includes("गुण extraction pending") && row.published === "2026-06-27"), "SRPF Group 2 must track the latest 27 June revised final selection/waiting list and keep extraction pending until version-matched.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 2, पुणे" && row.links.some((link) => link.url === "https://www.mahapolice.gov.in/police-recruitment/" && link.label.includes("27 जून 2026"))), "SRPF Group 2 must link the official Maharashtra Police archive entry for the 27 June final selection and final waiting list.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 15, बिरसी कॅम्प" && row.published === "2026-08-14" && row.status.includes("14 ऑगस्टला") && row.status.includes("cutoff नोंदवू नये")), "SRPF Group 15 must track post-final-list updates and keep unverified cutoffs out.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 15, बिरसी कॅम्प" && row.links.some((link) => link.url === "https://maharashtrasrpf.gov.in/recruitment/659e75d3ce2473c5d5c65e3c")), "SRPF Group 15 official recruitment page is missing.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 15, बिरसी कॅम्प" && row.published === "2026-08-14" && row.documents.includes("अंतिम निवड यादी") && row.status.includes("15 जून") && row.status.includes("16 जून") && row.status.includes("14 जुलै") && row.status.includes("14 ऑगस्ट") && row.status.includes("cutoff PDF") && row.status.includes("पडताळणी बाकी")), "SRPF Group 15 must preserve the final-list and subsequent waiting-list updates while keeping category cutoff extraction pending.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 20, वरणगाव" && row.published === "2026-09-30" && row.status.includes("56 numeric") && row.status.includes("25 ऑगस्ट 2026") && row.status.includes("अंतिम मेरिट नाहीत") && row.status.includes("category-wise अंतिम गुण extraction बाकी")), "SRPF Group 20 must preserve the historical initial matrix, later final-list dates and pending final merit extraction.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 20, वरणगाव" && row.links.some((link) => link.url === "https://maharashtrasrpf.gov.in/recruitment/69b40226e5d15a2b8061b2be")), "SRPF Group 20 official recruitment page is missing.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 20, वरणगाव" && row.status.includes("तारीख/आवृत्ती विसंगती") && row.status.includes("56 numeric") && row.status.includes("अंतिम मेरिट नाहीत")), "SRPF Group 20 must flag the 1:10 PDF date inconsistency and label its numeric cutoffs as historical, not final.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 20, वरणगाव" && row.links.some((link) => link.url.includes("33133df0cf75af45e5540f28eeb498c4.pdf"))), "SRPF Group 20 provisional 1:10 cutoff PDF link is missing.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 4, नागपूर" && row.status.includes("21 प्रवर्ग/समांतर") && row.published === "2026-05-07"), "SRPF Group 4 source register status must match the extracted official final cutoff data.");
const officialDirectLinks = [...police2022DirectLinks, ...police2024DirectLinks].flatMap((row) => row.links);
assert.ok(officialDirectLinks.length >= 8, "Direct official PDF source links are incomplete.");
assert.ok(officialDirectLinks.every((link) => link.url.startsWith("https://www.mahapolice.gov.in/uploads/police_recruitment/") || ["https://maharashtrasrpf.gov.in/recruitment/659e7131ce2473c5d5c65dac", "https://maharashtrasrpf.gov.in/recruitment/659e75d3ce2473c5d5c65e3c", "https://maharashtrasrpf.gov.in/recruitment/69b40226e5d15a2b8061b2be", "https://www.mahapolice.gov.in/police-recruitment/"].includes(link.url)), "Direct source links must use an official Police PDF or SRPF recruitment page.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 2, पुणे" && row.links.some((link) => link.url.endsWith("484ebb1595200ae37c2f87105d43ab60.pdf"))), "SRPF Group 2 revised final PDF link is missing.");

const group4FinalCutoffs = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 4, नागपूर");
assert.equal(group4FinalCutoffs.length, 21, "SRPF Group 4 final cutoff table must contain all 21 published category/parallel rows.");
assert.ok(group4FinalCutoffs.every((row) => row.cycle === "2024-25" && row.stage.includes("Final") && row.marksOutOf === 200 && row.vacancies === 52 && row.scoreLabel === "अंतिम एकत्रित गुण"), "SRPF Group 4 final cutoffs must use the correct cycle, stage, marks scale, vacancy count and label.");
assert.ok(group4FinalCutoffs.every((row) => row.sourceUrl === "https://www.mahapolice.gov.in/uploads/police_recruitment/19bfe28b1bc956b3567b7c6d65343ac7.pdf"), "Every SRPF Group 4 final cutoff must link to the same official PDF.");
assert.ok(group4FinalCutoffs.every((row) => !Object.keys(row).some((key) => /candidate|name|dob|application.?number|chest|roll/i.test(key))), "Final cutoff aggregates must not contain candidate PII.");
const nagpurCityFinalCutoffs = verifiedCutoffs.filter((row) => row.unit === "पोलीस आयुक्तालय, नागपूर शहर" && row.post === "पोलीस शिपाई" && row.cycle === "2024-25" && row.parallelReservation === "सर्वसाधारण");
assert.equal(nagpurCityFinalCutoffs.length, 11, "Nagpur City final selection must contain 11 general-category aggregate rows.");
assert.ok(nagpurCityFinalCutoffs.every((row) => row.stage.includes("अंतिम निवड") && row.marksOutOf === 150 && row.finalMarksOutOf === 150 && row.finalMerit === row.cutoff && row.vacancies === null), "Nagpur City general cutoffs must remain final-list aggregates out of 150 with unknown vacancy counts left blank.");
assert.ok(nagpurCityFinalCutoffs.every((row) => row.sourceUrl === "https://www.mahapolice.gov.in/uploads/police_recruitment/12041022ccea95b12c337ff9bf9af5e4.pdf" && row.publishedOn === "2026-05-30" && row.interpretation.includes("स्वतंत्र विभागीय cutoff घोषणा नसून")), "Nagpur City final cutoff rows must retain official source provenance and derived-cutoff caveat.");
assert.ok(nagpurCityFinalCutoffs.every((row) => !Object.keys(row).some((key) => /candidate|name|dob|application.?number|chest|roll/i.test(key))), "Nagpur City cutoff aggregates must not contain candidate PII.");
const expectedNagpurCityFinalRows = [["OPEN",127],["SC",119],["ST",112],["VJ-A",123],["NT-B",125],["NT-C",123],["NT-D",122],["SBC",121],["OBC",123],["SEBC",119],["EWS",107]].map((row) => row.join("|")).sort();
const actualNagpurCityFinalRows = nagpurCityFinalCutoffs.map((row) => [row.category,row.cutoff].join("|")).sort();
assert.deepEqual(actualNagpurCityFinalRows, expectedNagpurCityFinalRows, "Nagpur City general-category final marks must match the official final selection PDF.");
const nagpurCityParallelCutoffs = verifiedCutoffs.filter((row) => row.unit === "पोलीस आयुक्तालय, नागपूर शहर" && row.post === "पोलीस शिपाई" && row.cycle === "2024-25" && ["SEBC", "EWS"].includes(row.category) && row.parallelReservation !== "सर्वसाधारण");
assert.equal(nagpurCityParallelCutoffs.length, 14, "Nagpur City SEBC/EWS final selection must contain 14 verified parallel-reservation aggregates.");
assert.ok(nagpurCityParallelCutoffs.every((row) => row.stage.includes("अंतिम निवड") && row.marksOutOf === 150 && row.finalMarksOutOf === 150 && row.finalMerit === row.cutoff && row.vacancies === null && row.sourceUrl === "https://www.mahapolice.gov.in/uploads/police_recruitment/12041022ccea95b12c337ff9bf9af5e4.pdf" && row.publishedOn === "2026-05-30" && row.interpretation.includes("स्वतंत्र विभागीय cutoff घोषणा नाही")), "Nagpur City parallel-reservation aggregates must preserve final-list provenance and derived-cutoff caveats.");
assert.ok(nagpurCityParallelCutoffs.every((row) => !Object.keys(row).some((key) => /candidate|name|dob|application.?number|chest|roll/i.test(key))), "Nagpur City parallel cutoff aggregates must not contain candidate PII.");
const expectedNagpurCityParallelRows = [
  ["SEBC","महिला",106],["SEBC","Home Guard",93],["SEBC","प्रकल्पग्रस्त",108],["SEBC","खेळाडू",100],["SEBC","पोलीस पाल्य",108],["SEBC","भूकंपग्रस्त",107],["SEBC","माजी सैनिक",90],
  ["EWS","महिला",90],["EWS","खेळाडू",83],["EWS","माजी सैनिक",82],["EWS","प्रकल्पग्रस्त",104],["EWS","पोलीस पाल्य",102],["EWS","Home Guard",98],["EWS","भूकंपग्रस्त",106]
].map((row) => row.join("|")).sort();
const actualNagpurCityParallelRows = nagpurCityParallelCutoffs.map((row) => [row.category,row.parallelReservation,row.cutoff].join("|")).sort();
assert.deepEqual(actualNagpurCityParallelRows, expectedNagpurCityParallelRows, "Nagpur City SEBC/EWS parallel-reservation final marks must match the official final selection PDF.");

const bhandaraDriverMerits = verifiedCutoffs.filter((row) => row.unit === "भंडारा जिल्हा पोलीस" && row.post === "पोलीस शिपाई चालक");
assert.equal(bhandaraDriverMerits.length, 21, "Bhandara driver final merit must contain 21 category/parallel-reservation aggregate rows.");
assert.ok(bhandaraDriverMerits.every((row) => row.cycle === "2022-23" && row.vacancies === 56 && row.physicalMarksOutOf === 50 && row.finalMarksOutOf === 150 && row.physicalMerit != null && row.finalMerit === row.cutoff), "Bhandara driver physical and final merit scales must be kept separate.");
assert.ok(bhandaraDriverMerits.every((row) => row.sourceUrl.endsWith("72682da3cbdf455bb78f830b38f99fc0.pdf") && row.interpretation.includes("2021") && row.interpretation.includes("विभागाने स्वतंत्र cutoff")), "Bhandara driver rows must retain official source and recruitment-year caveat.");
assert.ok(bhandaraDriverMerits.every((row) => !Object.keys(row).some((key) => /candidate|name|dob|application.?number|chest|roll/i.test(key))), "Driver merit aggregates must not contain candidate PII.");
const bhandaraDriverKeys = bhandaraDriverMerits.map((row) => [row.cycle, row.unit, row.post, row.category, row.parallelReservation].join("|"));
assert.equal(new Set(bhandaraDriverKeys).size, bhandaraDriverKeys.length, "Bhandara driver category/parallel-reservation combinations must be unique.");

const expectedBhandaraDriverRows = [
  ["OPEN", "सर्वसाधारण", 45, 139],
  ["OPEN", "Home Guard", 45, 139],
  ["OPEN", "प्रकल्पग्रस्त", 47, 136],
  ["OPEN", "माजी सैनिक", 46, 128],
  ["OPEN", "महिला", 50, 126],
  ["OPEN", "खेळाडू", 42, 131],
  ["SC", "सर्वसाधारण", 46, 131],
  ["SC", "माजी सैनिक", 48, 114],
  ["SC", "महिला", 30, 109],
  ["ST", "सर्वसाधारण", 44, 124],
  ["ST", "महिला", 34, 112],
  ["VJ-A", "सर्वसाधारण", 47, 135],
  ["NT-B", "अनाथ", 31, 105],
  ["NT-C", "सर्वसाधारण", 47, 138],
  ["NT-D", "सर्वसाधारण", 45, 136],
  ["SBC", "सर्वसाधारण", 43, 134],
  ["OBC", "सर्वसाधारण", 45, 137],
  ["OBC", "महिला", 47, 125],
  ["OBC", "माजी सैनिक", 50, 124],
  ["EWS", "सर्वसाधारण", 47, 134],
  ["EWS", "महिला", 27, 77]
].map((row) => row.join("|")).sort();
const actualBhandaraDriverRows = bhandaraDriverMerits
  .map((row) => [row.category, row.parallelReservation, row.physicalMerit, row.finalMerit].join("|"))
  .sort();
assert.deepEqual(actualBhandaraDriverRows, expectedBhandaraDriverRows, "Bhandara category-wise physical/final marks must match the official final selection PDF.");

assert.ok(bhandaraDriverMerits.every((row) => row.cutoff === row.finalMerit && row.marksOutOf === row.finalMarksOutOf && row.physicalMerit <= row.physicalMarksOutOf), "Bhandara displayed cutoff must equal final merit; physical and final scales must remain distinct.");
assert.ok(bhandaraDriverMerits.every((row) => row.stage.includes("अंतिम निवड") && row.interpretation.includes("स्वतंत्र cutoff म्हणून जाहीर केलेले नाहीत")), "Bhandara derived final-list aggregates must be clearly distinguished from department-issued cutoffs.");

const daundCutoffs = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 7, दौंड");
assert.equal(daundCutoffs.length, 48, "SRPF Group 7 Daund must contain 48 numeric category/parallel cutoff cells.");
assert.ok(daundCutoffs.every((row) => row.stage.includes("प्रारंभिक") && row.stage.includes("1:10") && row.stage.includes("तात्पुरती") && row.interpretation.includes("2 जून 2026") && row.interpretation.includes("ऐतिहासिक प्रारंभिक cutoff") && row.marksOutOf === 100 && row.vacancies === 165 && row.sourceUrl.endsWith("530f8fc48cda5fdfb5862bbdb0362800.pdf")), "Daund 25 April cutoffs must remain labelled historical initial physical marks, superseded by the 2 June revised provisional list.");
assert.equal(daundCutoffs.find((row) => row.category === "OPEN" && row.parallelReservation === "सर्वसाधारण")?.cutoff, 17, "Daund OPEN General cutoff must match the official matrix.");
assert.equal(daundCutoffs.find((row) => row.category === "SBC" && row.parallelReservation === "माजी सैनिक")?.cutoff, 92, "Daund SBC Ex-servicemen cutoff must match the official matrix.");
assert.equal(daundCutoffs.find((row) => row.category === "NT-C" && row.parallelReservation === "अनाथ")?.cutoff, 11, "Daund NT-C orphan cutoff must match the official matrix.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 7, दौंड" && row.status.includes("48 numeric") && row.status.includes("2 जून 2026") && row.status.includes("ऐतिहासिक प्रारंभिक cutoff")), "Daund source register must disclose the revised provisional list and keep the April cutoff historical.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 7, दौंड" && row.links.some((link) => link.url.endsWith("530f8fc48cda5fdfb5862bbdb0362800.pdf"))), "Daund official 1:10 cutoff PDF link is missing.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 7, दौंड" && row.links.some((link) => link.url === "https://www.mahapolice.gov.in/police-recruitment/" && link.label.includes("2 जून 2026"))), "Daund revised 2 June provisional selection and waiting list must link to the official recruitment archive.");
const group20Cutoffs = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 20, वरणगाव");
assert.equal(group20Cutoffs.length, 56, "Group 20 initial matrix must contain 56 numeric category/parallel cutoff cells including Orphan A/B.");
assert.ok(group20Cutoffs.every((row) => row.stage.includes("प्रारंभिक") && row.stage.includes("1:10") && row.interpretation.includes("09/04/2026") && row.interpretation.includes("25 ऑगस्ट 2026") && row.vacancies == null), "Group 20 cutoff rows must remain historical initial 1:10 marks with date conflict and final-list distinction.");
assert.equal(group20Cutoffs.find((row) => row.category === "OPEN" && row.parallelReservation === "सर्वसाधारण")?.cutoff, 97, "Group 20 OPEN General cutoff must match the official matrix.");
assert.equal(group20Cutoffs.find((row) => row.category === "सर्व प्रवर्ग" && row.parallelReservation === "अनाथ B")?.cutoff, 95, "Group 20 orphan B cutoff must match the official matrix.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 20, वरणगाव" && row.status.includes("56 numeric") && row.status.includes("तारीख/आवृत्ती विसंगती")), "Group 20 source register must preserve the PDF date conflict.");

const group17Chandrapur = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 17, चंद्रपूर (चंद्रपूर)");
const group17Gadchiroli = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 17, चंद्रपूर (गडचिरोली)");
const group17Gondia = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 17, चंद्रपूर (गोंदिया)");
assert.equal(group17Chandrapur.length, 12, "Group 17 Chandrapur page 23 must contain 12 numeric cutoffs.");
assert.equal(group17Gadchiroli.length, 22, "Group 17 Gadchiroli page 55 must contain 22 numeric cutoffs.");
assert.equal(group17Gondia.length, 11, "Group 17 Gondia page 2 must contain 11 numeric cutoffs.");
assert.ok([...group17Chandrapur, ...group17Gadchiroli, ...group17Gondia].every((row) => row.stage.includes("1:10") && row.marksOutOf === 100 && row.vacancies == null && row.sourceUrl.includes("62266fd5a26affea8c4ac576ed2f496b.pdf")), "Group 17 cutoffs must be 1:10 physical eligibility marks, not final merit.");
assert.equal(group17Chandrapur.find((row) => row.category === "OPEN" && row.parallelReservation === "सर्वसाधारण")?.cutoff, 95, "Group 17 Chandrapur OPEN General cutoff must match the official matrix.");
assert.equal(group17Gadchiroli.find((row) => row.category === "SC" && row.parallelReservation === "अनाथ A/B")?.cutoff, 77, "Group 17 Gadchiroli SC orphan cutoff must match the official matrix.");
assert.equal(group17Gondia.find((row) => row.category === "OPEN" && row.parallelReservation === "माजी सैनिक")?.cutoff, 91, "Group 17 Gondia OPEN ex-serviceman cutoff must match the official matrix.");
const group13Cutoffs = verifiedCutoffs.filter((row) => row.unit === "SRPF गट क्र. 13, विसोरा");
assert.equal(group13Cutoffs.length, 24, "SRPF Group 13 must contain all 24 numeric category/parallel cutoff cells.");
assert.ok(group13Cutoffs.every((row) => row.stage.includes("1:10") && row.marksOutOf === 100 && row.vacancies == null && row.sourceUrl.endsWith("e1b315bf0e3cd3a5cc877060fe64ef26.pdf")), "Group 13 cutoffs must remain labelled physical marks for 1:10 written eligibility, not final merit.");
assert.equal(group13Cutoffs.find((row) => row.category === "OPEN" && row.parallelReservation === "सर्वसाधारण")?.cutoff, 97, "Group 13 OPEN General cutoff must match the official matrix.");
assert.equal(group13Cutoffs.find((row) => row.category === "OBC" && row.parallelReservation === "भूकंपग्रस्त")?.cutoff, 59, "Group 13 OBC earthquake-affected cutoff must match the official matrix.");
assert.ok(police2024SourceRegister.some((row) => row.unit === "SRPF गट क्र. 13, विसोरा" && row.status.includes("24 numeric") && row.status.includes("अंतिम निवड मेरिट नाहीत")), "Group 13 source register must distinguish 1:10 cutoff from final selection merit.");
assert.ok(police2024DirectLinks.some((row) => row.unit === "SRPF गट क्र. 13, विसोरा" && row.links.some((link) => link.url.endsWith("e1b315bf0e3cd3a5cc877060fe64ef26.pdf"))), "Group 13 official cutoff matrix PDF link is missing.");

const page = readFileSync(new URL("../src/pages/mr/mahabharti-data-center.astro", import.meta.url), "utf8");
assert.ok(page.includes("MAHARASHTRA POLICE BHARTI CUTOFF · MERIT DATA EXPLORER") && page.includes("अर्जसंख्या व उपस्थिती — अधिकृत PDF पुरावे"), "Bilingual primary keyword and concise meta description must be present.");
assert.ok(page.includes("अर्ज, उपस्थिती व लेखी पात्र संख्या") && page.includes("लेखी परीक्षेसाठी पात्र") && page.includes("writtenEligibleNote"), "The separate written-eligible count and its version note must be displayed.");
assert.ok(page.includes('title="महाराष्ट्र पोलीस भरती कटऑफ 2024-25 | अंतिम मेरिट व अर्जसंख्या"') && page.includes("<h1>महाराष्ट्र पोलीस भरती<br/><em>कटऑफ व मेरिट डेटा सेंटर</em></h1>") && page.includes("तलाठी 2023"), "Primary Marathi SEO title, H1 and recruitment keyword coverage must remain present.");
assert.ok(page.includes("पोलीस भरती — अधिकृत युनिटनिहाय अर्ज, उपस्थिती व लेखी पात्र संख्या") && page.includes("अधिकृत आकडा उपलब्ध नाही"), "Unit-level applications, attendance and written-eligible coverage must be displayed separately from category cutoffs.");
assert.match(page, /noIndex=\{true\}/, "Incomplete data explorer must remain noindex.");
const baseLayout = readFileSync(new URL("../src/layouts/Base.astro", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../src/pages/sitemap.xml.ts", import.meta.url), "utf8");
assert.ok(baseLayout.includes('name="robots" content={noIndex ? "noindex,nofollow" : "index,follow,max-image-preview:large"}'), "Base layout must emit the correct robots directive.");
assert.ok(baseLayout.includes('<link rel="canonical" href={canonical} />'), "Base layout canonical URL output is missing.");
assert.ok(baseLayout.includes('hreflang={locale.tag}'), "Localized hreflang generation is missing.");
assert.ok(sitemap.includes("noIndex") && sitemap.includes(".filter("), "Sitemap must filter out noindex pages.");
for (const id of ["mb-cycle", "mb-category", "mb-unit-type", "mb-district", "mb-post", "mb-stage", "mb-parallel", "mb-search", "mb-reset", "mb-result-count", "talathi-search", "talathi-result-count"]) {
  assert.ok(page.includes('id="' + id + '"'), "Missing working explorer control: " + id);
}
assert.ok(page.includes("talathi-rows"), "Talathi district table is missing.");
assert.ok(page.includes("Physical Merit (मैदानी)") && page.includes("Final Merit (अंतिम)"), "The main merit table must separate physical and final merit columns.");
assert.ok(page.includes("r.physicalMerit") && page.includes("r.finalMerit"), "The explorer must display separate physical and final merit values when both are published.");
assert.ok(page.includes("अधिकृत घोषित cutoff नसून") && page.includes("वर्ष-विसंगती"), "Derived Bhandara driver merit and the source year discrepancy must be disclosed.");
assert.ok(page.includes('r.post ? r.post + " · " : ""') && page.includes("{r.documents}"), "Source cards must render the recruitment post and document description.");
assert.ok(page.includes("अर्ज संख्या") && page.includes("उपस्थित"), "Application and appeared-count columns are required.");
const dataModel = readFileSync(new URL("../src/data/mahabharti.ts", import.meta.url), "utf8");
assert.ok(dataModel.includes("applicationCount?: number | null") && dataModel.includes("appearedCount?: number | null"), "Merit data model must support sourced application and attendance counts.");
assert.ok(page.includes("policeCountCoverage.status") && page.includes("talathi2023Summary.countSourceUrl"), "Application and attendance provenance must be visible in the explorer.");
assert.ok(page.includes("उपस्थिती") && page.includes("अर्जसंख्या"), "Page SEO copy must explicitly cover applications and attendance.");
assert.ok(page.includes("MPSC Group B"), "MPSC source register section is missing.");
assert.ok(page.includes("RECRUITMENT DATA FAQ") && page.includes("mb-faq-item") && page.includes("application/ld+json") && page.includes("FAQPage"), "Visible recruitment FAQs and matching FAQ structured data are required.");
assert.ok(["Maharashtra Police Bharti Cut Off 2024-25","SRPF 1:10 cutoff list","Talathi Bharti 2023 district-wise application count","Police Bharti Driver skill test","MPSC PSI STI ASO merit list Maharashtra"].every((term) => page.includes(term)), "Core Marathi-English recruitment search intents must appear in visible FAQs and schema source.");
assert.ok(page.includes("10,41,713") && page.includes("8,64,960") && page.includes("1:10"), "SEO FAQ answers must match verified recruitment counts and stage rules.");
assert.ok(page.includes("डेटा पडताळणी: १४ डिसेंबर २०२६") && page.includes('"dateModified":"2026-12-14"') && page.includes('"inLanguage":"mr-IN"'), "SEO trust date and FAQ structured-data locale/date must be explicit.");
assert.ok(page.includes("srpfGroup8Cutoffs"), "SRPF Group 8 data must be rendered in the explorer.");
assert.ok(page.includes("talathi2023FinalCutoffs"), "Talathi final category cutoff table is missing.");
assert.ok(page.includes("police2024DirectLinks"), "Direct official PDF links are not rendered in the source register.");
assert.ok(page.includes("image-100kb"), "GetToolora 100KB referral link is missing.");

console.log("MahaBharti data checks passed: 36 Talathi districts, official total reconciliation, verified stage records, source registers, no-PII rule and explorer controls.");
