/* 표본 — 가상 기관의 2026년 징계 의결·집행 대장입니다.
   사건번호·성명·금액은 표본을 위해 지어낸 값이며 실존 사건과 관계가 없습니다.
   기준일은 2026-12-10입니다. 열은 아래 COLS 순서로 만듭니다. */

export const COLS = ["caseNo", "name", "org", "rank", "cause", "breach", "occurred", "requested", "committee",
  "members", "present", "votes", "notice", "hearing", "decided", "action", "notified", "explained", "appeal",
  "amount", "fine", "evidence", "note"];

export const HEAD_KO = "사건번호,대상자,소속,직급,징계사유,비위유형,사유발생일,의결요구일,징계위원회,위원수,출석위원,찬성,출석통지일,개최일,의결일,징계종류,처분일,설명서교부일,소청청구일,부가금대상액,징계부가금,증빙,비고";
export const HEAD_EN = "Case no,Subject,Agency,Rank,Cause,Breach,Occurred,Requested,Committee,Members,Present,Votes,Notice,Hearing,Decided,Action,Disposed,Reasons delivered,Appeal,Surcharge base,Surcharge,Evidence,Note";

const BAD_KO = `사건번호,대상자,소속,직급,징계사유,비위유형,사유발생일,의결요구일,징계위원회,위원수,출석위원,찬성,출석통지일,개최일,의결일,징계종류,처분일,설명서교부일,소청청구일,부가금대상액,징계부가금,증빙,비고
RM-2026-001,김시효,감사담당관,사무관,직무상 비밀 누설,기타,2022-05-01,2026-11-01,보통,5,5,3,2026-11-05,2026-11-10,2026-11-20,견책,2026-12-01,2026-12-01,,, ,조사보고서,
RM-2026-002,이정족,기록관리과,주무관,복무 위반,기타,2024-03-10,2026-11-01,보통,7,4,3,2026-11-05,2026-11-10,2026-11-20,감봉,2026-11-28,2026-11-28,,, ,출근기록,위원 4명 출석
RM-2026-003,박부가,재정과,서기관,금품 수수,금품·향응,2025-02-01,2026-11-02,보통,5,5,4,2026-11-06,2026-11-12,2026-11-25,해임,2026-12-05,2026-12-05,,2000000,15000000,수사기록,부가금 5배 초과
RM-2026-004,최의결,민원과,주무관,문서 미보고,기타,2024-01-15,2026-06-01,보통,5,5,3,2026-06-05,2026-06-10,2026-08-20,견책,2026-09-01,2026-09-01,,, ,조사보고서,의결 80일
RM-2026-005,정처분,기록관리과,사서,무단 결근,기타,2024-06-01,2026-09-01,보통,5,5,3,2026-09-05,2026-09-10,2026-09-20,감봉,2026-10-20,2026-10-20,,, ,복무대장,처분 30일
RM-2026-006,한통지,보존과,주무관,지시 불이행,기타,2024-04-01,2026-10-01,보통,5,5,3,2026-10-08,2026-10-10,2026-10-20,견책,2026-10-25,2026-10-25,,, ,지시문,통지 2일 전
RM-2026-007,서설명,기록정책과,사무관,예산 유용,공금 횡령·유용,2024-02-01,2026-10-01,보통,5,5,3,2026-10-02,2026-10-07,2026-10-15,정직,2026-10-20,,,5000000,10000000,회계장부,
RM-2026-008,강경고,민원과,주무관,태도 불량,기타,2025-05-01,2026-10-05,보통,5,5,3,2026-10-06,2026-10-12,2026-10-20,경고,2026-10-24,2026-10-24,,, ,민원기록,징계 종류 아님
RM-2026-009,조소청,감사담당관,사무관,직무유기,기타,2024-08-01,2026-09-15,보통,5,6,4,2026-09-18,2026-09-25,2026-09-30,감봉,2026-10-05,2026-10-05,2026-12-15,, ,조사보고서,소청 71일
RM-2026-010,윤증빙,기록관리과,주무관,개인정보 열람,기타,2025-01-10,2026-10-10,보통,5,5,3,2026-10-12,2026-10-16,2026-10-25,견책,2026-10-30,2026-10-30,,, ,,
RM-2026-001,임중복,보존과,사서,복무 위반,기타,2025-02-01,2026-10-15,보통,5,5,3,2026-10-16,2026-10-20,2026-10-28,견책,2026-11-02,2026-11-02,,, ,조사보고서,
RM-2026-012,장임박,보존과,,복무 위반,기타,2023-12-01,2026-11-15,,5,5,3,2026-11-16,2026-11-20,2026-11-28,견책,2026-12-03,2026-12-03,,, ,조사보고서,시효 16일 전`;

const CLEAN_KO = `사건번호,대상자,소속,직급,징계사유,비위유형,사유발생일,의결요구일,징계위원회,위원수,출석위원,찬성,출석통지일,개최일,의결일,징계종류,처분일,설명서교부일,소청청구일,부가금대상액,징계부가금,증빙,비고
CL-2026-001,김절차,기록관리과,사무관,지시 불이행,기타,2024-09-01,2026-10-01,보통,5,5,3,2026-10-05,2026-10-10,2026-10-20,견책,2026-10-28,2026-10-28,,, ,조사보고서,
CL-2026-002,이금품,재정과,서기관,금품 수수,금품·향응,2025-03-01,2026-10-05,중앙,9,7,5,2026-10-06,2026-10-15,2026-11-20,해임,2026-12-01,2026-12-01,,3000000,9000000,수사기록,5배 이내
CL-2026-003,박성희,감사담당관,사무관,성희롱,성희롱,2020-05-01,2026-10-10,중앙,9,8,6,2026-10-11,2026-10-20,2026-11-30,정직,2026-12-05,2026-12-05,,, ,조사보고서,시효 10년
CL-2026-004,최횡령,회계과,주무관,공금 횡령,공금 횡령·유용,2022-02-01,2026-10-08,보통,5,5,4,2026-10-09,2026-10-15,2026-10-25,감봉,2026-11-01,2026-11-01,,1200000,4800000,회계장부,
CL-2026-005,정복무,기록관리과,사서,무단 결근,기타,2025-06-01,2026-11-01,보통,5,5,3,2026-11-03,2026-11-09,2026-11-18,감봉,2026-11-25,2026-11-25,,, ,복무대장,
CL-2026-006,한문서,보존과,주무관,문서 미보고,기타,2024-12-01,2026-10-15,보통,7,6,4,2026-10-19,2026-10-23,2026-11-02,견책,2026-11-10,2026-11-10,2026-12-01,, ,조사보고서,소청 21일
CL-2026-007,서예산,기획과,사무관,예산 유용,공금 횡령·유용,2023-09-01,2026-10-20,중앙,9,8,6,2026-10-21,2026-11-02,2026-12-10,정직,2026-12-18,2026-12-18,,2500000,10000000,회계장부,5배 이내
CL-2026-008,강태도,민원과,주무관,태도 불량,기타,2025-08-01,2026-10-25,보통,5,5,3,2026-10-27,2026-11-02,2026-11-11,견책,2026-11-18,2026-11-18,,, ,민원기록,
CL-2026-009,조직무,감사담당관,사무관,직무유기,기타,2024-10-01,2026-09-15,보통,5,5,4,2026-09-18,2026-09-25,2026-10-05,감봉,2026-10-12,2026-10-12,2026-11-05,, ,조사보고서,소청 24일
CL-2026-010,윤개인,기록관리과,주무관,개인정보 열람,기타,2025-04-01,2026-10-10,보통,5,6,4,2026-10-12,2026-10-16,2026-10-26,견책,2026-11-02,2026-11-02,,, ,접속기록,
CL-2026-011,임증거,보존과,사서,복무 위반,기타,2025-05-01,2026-10-20,보통,5,5,3,2026-10-22,2026-10-27,2026-11-05,견책,2026-11-12,2026-11-12,,, ,출근기록,
CL-2026-012,장차분,기획과,주무관,지시 불이행,기타,2025-07-01,2026-11-01,보통,5,5,3,2026-11-04,2026-11-10,2026-11-19,감봉,2026-11-26,2026-11-26,,, ,지시문,`;

const BAD_EN = `Case no,Subject,Agency,Rank,Cause,Breach,Occurred,Requested,Committee,Members,Present,Votes,Notice,Hearing,Decided,Action,Disposed,Reasons delivered,Appeal,Surcharge base,Surcharge,Evidence,Note
RM-2026-001,Kim Si-hyo,Audit office,Deputy director,Disclosure of official secrets,Other,2022-05-01,2026-11-01,Ordinary,5,5,3,2026-11-05,2026-11-10,2026-11-20,Reprimand,2026-12-01,2026-12-01,,, ,Investigation report,
RM-2026-002,Lee Jeong-jok,Records division,Officer,Service violation,Other,2024-03-10,2026-11-01,Ordinary,7,4,3,2026-11-05,2026-11-10,2026-11-20,Pay cut,2026-11-28,2026-11-28,,, ,Attendance record,4 members present
RM-2026-003,Park Bu-ga,Finance division,Director,Gift taking,Gifts,2025-02-01,2026-11-02,Ordinary,5,5,4,2026-11-06,2026-11-12,2026-11-25,Removal,2026-12-05,2026-12-05,,2000000,15000000,Investigation file,Surcharge over 5x
RM-2026-004,Choi Ui-gyeol,Civil service,Officer,Failure to report,Other,2024-01-15,2026-06-01,Ordinary,5,5,3,2026-06-05,2026-06-10,2026-08-20,Reprimand,2026-09-01,2026-09-01,,, ,Investigation report,80 days to decide
RM-2026-005,Jeong Cheo-bun,Records division,Librarian,Unexcused absence,Other,2024-06-01,2026-09-01,Ordinary,5,5,3,2026-09-05,2026-09-10,2026-09-20,Pay cut,2026-10-20,2026-10-20,,, ,Leave register,30 days to dispose
RM-2026-006,Han Tong-ji,Preservation,Officer,Disobedience,Other,2024-04-01,2026-10-01,Ordinary,5,5,3,2026-10-08,2026-10-10,2026-10-20,Reprimand,2026-10-25,2026-10-25,,, ,Instruction,Notice 2 days before
RM-2026-007,Seo Seol-myeong,Policy division,Deputy director,Misuse of budget,Embezzlement,2024-02-01,2026-10-01,Ordinary,5,5,3,2026-10-02,2026-10-07,2026-10-15,Suspension,2026-10-20,,,5000000,10000000,Ledger,
RM-2026-008,Kang Gyeong-go,Civil service,Officer,Poor attitude,Other,2025-05-01,2026-10-05,Ordinary,5,5,3,2026-10-06,2026-10-12,2026-10-20,Warning,2026-10-24,2026-10-24,,, ,Complaint record,Not a sanction
RM-2026-009,Jo So-cheong,Audit office,Deputy director,Dereliction,Other,2024-08-01,2026-09-15,Ordinary,5,6,4,2026-09-18,2026-09-25,2026-09-30,Pay cut,2026-10-05,2026-10-05,2026-12-15,, ,Investigation report,Appeal on day 71
RM-2026-010,Yoon Jeung-bing,Records division,Officer,Personal data access,Other,2025-01-10,2026-10-10,Ordinary,5,5,3,2026-10-12,2026-10-16,2026-10-25,Reprimand,2026-10-30,2026-10-30,,, ,,
RM-2026-001,Lim Jung-bok,Preservation,Librarian,Service violation,Other,2025-02-01,2026-10-15,Ordinary,5,5,3,2026-10-16,2026-10-20,2026-10-28,Reprimand,2026-11-02,2026-11-02,,, ,Investigation report,
RM-2026-012,Jang Im-bak,Preservation,,Service violation,Other,2023-12-01,2026-11-15,,5,5,3,2026-11-16,2026-11-20,2026-11-28,Reprimand,2026-12-03,2026-12-03,,, ,Investigation report,16 days before limitation`;

const CLEAN_EN = `Case no,Subject,Agency,Rank,Cause,Breach,Occurred,Requested,Committee,Members,Present,Votes,Notice,Hearing,Decided,Action,Disposed,Reasons delivered,Appeal,Surcharge base,Surcharge,Evidence,Note
CL-2026-001,Kim Jeol-cha,Records division,Deputy director,Disobedience,Other,2024-09-01,2026-10-01,Ordinary,5,5,3,2026-10-05,2026-10-10,2026-10-20,Reprimand,2026-10-28,2026-10-28,,, ,Investigation report,
CL-2026-002,Lee Geum-pum,Finance division,Director,Gift taking,Gifts,2025-03-01,2026-10-05,Central,9,7,5,2026-10-06,2026-10-15,2026-11-20,Removal,2026-12-01,2026-12-01,,3000000,9000000,Investigation file,Within 5x
CL-2026-003,Park Seong-hui,Audit office,Deputy director,Sexual harassment,Sexual harassment,2020-05-01,2026-10-10,Central,9,8,6,2026-10-11,2026-10-20,2026-11-30,Suspension,2026-12-05,2026-12-05,,, ,Investigation report,10-year limitation
CL-2026-004,Choi Hoeng-ryeong,Accounting,Officer,Embezzlement of public funds,Embezzlement,2022-02-01,2026-10-08,Ordinary,5,5,4,2026-10-09,2026-10-15,2026-10-25,Pay cut,2026-11-01,2026-11-01,,1200000,4800000,Ledger,
CL-2026-005,Jeong Bok-mu,Records division,Librarian,Unexcused absence,Other,2025-06-01,2026-11-01,Ordinary,5,5,3,2026-11-03,2026-11-09,2026-11-18,Pay cut,2026-11-25,2026-11-25,,, ,Leave register,
CL-2026-006,Han Mun-seo,Preservation,Officer,Failure to report,Other,2024-12-01,2026-10-15,Ordinary,7,6,4,2026-10-19,2026-10-23,2026-11-02,Reprimand,2026-11-10,2026-11-10,2026-12-01,, ,Investigation report,Appeal on day 21
CL-2026-007,Seo Ye-san,Planning,Deputy director,Misuse of budget,Embezzlement,2023-09-01,2026-10-20,Central,9,8,6,2026-10-21,2026-11-02,2026-12-10,Suspension,2026-12-17,2026-12-17,,2500000,10000000,Ledger,Within 5x
CL-2026-008,Kang Tae-do,Civil service,Officer,Poor attitude,Other,2025-08-01,2026-10-25,Ordinary,5,5,3,2026-10-27,2026-11-02,2026-11-11,Reprimand,2026-11-18,2026-11-18,,, ,Complaint record,
CL-2026-009,Jo Jik-mu,Audit office,Deputy director,Dereliction,Other,2024-10-01,2026-09-15,Ordinary,5,5,4,2026-09-18,2026-09-25,2026-10-05,Pay cut,2026-10-12,2026-10-12,2026-11-05,, ,Investigation report,Appeal on day 24
CL-2026-010,Yoon Gae-in,Records division,Officer,Personal data access,Other,2025-04-01,2026-10-10,Ordinary,5,6,4,2026-10-12,2026-10-16,2026-10-26,Reprimand,2026-11-02,2026-11-02,,, ,Access log,
CL-2026-011,Lim Jeung-geo,Preservation,Librarian,Service violation,Other,2025-05-01,2026-10-20,Ordinary,5,5,3,2026-10-22,2026-10-27,2026-11-05,Reprimand,2026-11-12,2026-11-12,,, ,Attendance record,
CL-2026-012,Jang Cha-bun,Planning,Officer,Disobedience,Other,2025-07-01,2026-11-01,Ordinary,5,5,3,2026-11-04,2026-11-10,2026-11-19,Pay cut,2026-11-26,2026-11-26,,, ,Instruction,`;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;
