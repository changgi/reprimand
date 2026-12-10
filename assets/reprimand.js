/*!
 * reprimand.js — 공무원 징계 의결·집행 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·classifyRow·rowVerdict 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「국가공무원법」 제78조는 징계사유를, 제79조는 징계의 종류를 파면·해임·강등·정직·감봉·견책
 *    여섯으로 정한다. 제78조의2는 금품·향응 수수와 공금 횡령·유용에 대해 취득·제공한 금전이나
 *    재산상 이익의 5배 내에서 징계부가금을 부과하도록 정한다.
 *  · 같은 법 제83조의2①은 징계의결 요구의 시효를 정한다 — 성매매 금지행위·성폭력범죄·아동청소년
 *    대상 성범죄·성희롱은 10년, 제78조의2① 각 호(금품·향응, 예산·기금·국고금·보조금·국유·공유재산
 *    횡령·배임·절도·사기·유용)는 5년, 그 밖의 사유는 3년이다. 같은 조②는 감사원 조사·수사로 절차를
 *    진행하지 못해 기간이 지나거나 1개월 미만으로 남으면 조사·수사 종료 통보를 받은 날부터 1개월이
 *    지난 날에 끝나는 것으로 본다.
 *  · 「공무원 징계령」 제9조①은 징계위원회가 요구서를 접수한 날부터 30일(중앙징계위원회는 60일)
 *    안에 의결하도록 정하고, 제10조①은 개최일 3일 전까지 출석통지서가 도달하게 한다.
 *  · 같은 영 제12조①은 위원 5인 이상의 출석과 출석위원 과반수의 찬성으로 의결하도록 정한다.
 *  · 제19조①은 처분권자가 의결서를 받은 날부터 15일 안에 징계처분을 하고 처분사유 설명서를
 *    교부하도록 정한다. 「국가공무원법」 제76조①은 처분사유 설명서를 받은 날부터 30일 안에
 *    소청심사를 청구할 수 있게 하고, 「행정소송법」 제20조는 소청 결정서를 송달받은 날부터 90일 안에
 *    행정소송을 제기할 수 있게 한다.
 *
 * 이 도구는 대장에 적힌 사실과 날짜만 센다. 징계 양정의 적정성이나 대상자의 책임을 판정하지 않으며,
 * 징계위원회의 의결이나 법원의 판단을 대신하지 않는다. 지방공무원·교원·군인·경찰·소방은 근거 법령과
 * 기간이 다를 수 있고, 기관의 규정이 다른 기간을 두면 그 값이 우선이다. 낮은 점수는 “이 대장은 아직
 * 징계 절차 점검을 통과하지 못했다”는 뜻이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "identity", ko: "사건·식별", en: "Case & identity", max: 10 },
  { key: "cause", ko: "징계사유·비위", en: "Cause & breach", max: 12 },
  { key: "limitation", ko: "징계시효", en: "Limitation", max: 16 },
  { key: "procedure", ko: "위원회 절차", en: "Committee procedure", max: 16 },
  { key: "decision", ko: "징계 종류·부가금", en: "Decision & surcharge", max: 14 },
  { key: "timing", ko: "의결·처분 기한", en: "Decision & disposition timing", max: 14 },
  { key: "notice", ko: "설명서·소청", en: "Reasons & appeal", max: 10 },
  { key: "record", ko: "증빙·기록", en: "Evidence & record", max: 8 },
];

const COLS = {
  caseNo: ["사건번호", "징계번호", "사건 번호", "case no", "case number", "case id"],
  name: ["대상자", "성명", "징계대상자", "name", "subject", "officer"],
  org: ["소속", "부서", "기관", "org", "agency", "department"],
  rank: ["직급", "직위", "계급", "rank", "position", "grade"],
  cause: ["징계사유", "사유", "비위사실", "cause", "misconduct", "reason"],
  breach: ["비위유형", "유형", "breach", "breach type", "category"],
  occurred: ["사유발생일", "발생일", "비위일", "occurred", "misconduct date", "occurred on"],
  requested: ["의결요구일", "징계요구일", "요구일", "requested", "decision requested", "requested on"],
  committee: ["징계위원회", "위원회", "committee", "board"],
  members: ["위원수", "위원 정원", "members", "committee size"],
  present: ["출석위원", "출석", "present", "present members"],
  votes: ["찬성", "찬성수", "votes", "votes for"],
  notice: ["출석통지일", "통지일", "notice", "notice date", "attendance notice"],
  hearing: ["개최일", "회의일", "심의일", "hearing", "hearing date", "meeting date"],
  decided: ["의결일", "의결서", "decided", "decision date", "decided on"],
  action: ["징계종류", "징계", "처분", "action", "sanction", "disciplinary action"],
  notified: ["처분일", "처분통보일", "notified", "disposed", "disposed on", "disposition date", "sanction date"],
  explained: ["설명서교부일", "처분사유설명서", "설명서", "explained", "reasons delivered", "reasons date"],
  appeal: ["소청청구일", "소청일", "appeal", "appeal date", "appeal filed"],
  amount: ["부가금대상액", "부가금 대상액", "금액", "amount", "surcharge base", "base amount"],
  fine: ["징계부가금", "부가금", "fine", "surcharge"],
  evidence: ["증빙", "증거", "evidence", "exhibits"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.caseNo === undefined && map.name === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseNum(raw) {
  const s = norm(raw).replace(/,/g, "").replace(/명$|일$/, "");
  if (!s || NONE.test(low(s))) return null;
  const n = s.match(/-?\d+(?:\.\d+)?/);
  return n ? Number(n[0]) : null;
}

export function parseMoney(raw) {
  const s = norm(raw).replace(/,/g, "").replace(/원$/, "");
  if (!s || NONE.test(low(s))) return null;
  const units = { "억": 1e8, "천만": 1e7, "백만": 1e6, "만": 1e4 };
  const re = /(\d+(?:\.\d+)?)\s*(억|천만|백만|만)?/g;
  let total = 0;
  let found = false;
  let m;
  while ((m = re.exec(s)) !== null) {
    const n = Number(m[1]);
    const u = m[2];
    if (u) { total += n * units[u]; found = true; } else if (!found) total = n;
  }
  return Number.isFinite(total) ? total : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/(\d{4})\D{1,4}(\d{1,2})\D{1,4}(\d{1,2})/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return Date.UTC(y, mo - 1, d);
}

export function dayDiff(fromRaw, toRaw) {
  const a = parseDate(fromRaw);
  const b = parseDate(toRaw);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function addDays(raw, days) {
  const a = parseDate(raw);
  if (a === null) return null;
  return a + days * 86400000;
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

/* ── 시효와 징계 종류 ────────────────────────────────── */
/* 시효 구분 — 10년(성 관련), 5년(금품·공금 등 제78조의2①), 3년(그 밖) */
export function breachKind(raw, causeRaw = "") {
  const s = `${low(raw)} ${low(causeRaw)}`;
  if (!s.trim()) return null;
  if (/(성희롱|성폭력|성매매|성범죄|아동|청소년|sexual|harassment|molest|prostitution)/.test(s)) return "ten";
  if (/(금품|향응|뇌물|횡령|유용|배임|절도|사기|공금|보조금|재산상|bribe|gift|embezzl|misappropriat|fraud|theft|kickback)/.test(s)) return "five";
  return "three";
}

export function limitationYears(kind) {
  if (kind === "ten") return 10;
  if (kind === "five") return 5;
  return 3;
}

/* 사유발생일 + N년 (같은 월·일, 2월 29일은 2월 28일) */
export function addYears(raw, years) {
  const a = parseDate(raw);
  if (a === null) return null;
  const d = new Date(a);
  const y = d.getUTCFullYear() + years;
  const m = d.getUTCMonth();
  const day = d.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(day, last));
}

export function actionKind(raw) {
  const s = low(raw).replace(/\s+/g, "");
  if (!s) return null;
  if (/(파면|dismissal|dismissed)/.test(s)) return "dismissal";
  if (/(해임|removal|removed)/.test(s)) return "removal";
  if (/(강등|demotion|demoted)/.test(s)) return "demotion";
  if (/(정직|suspension|suspended)/.test(s)) return "suspension";
  if (/(감봉|paycut|salaryreduction|reduction)/.test(s)) return "paycut";
  if (/(견책|reprimand|reproof)/.test(s)) return "reprimand";
  return null;
}

export function isHeavy(kind) {
  return ["dismissal", "removal", "demotion", "suspension"].includes(kind);
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null) {
  const kind = breachKind(row.breachRaw, row.causeRaw);
  const years = limitationYears(kind);
  const deadline = addYears(row.occurredRaw, years);
  const requested = parseDate(row.requestedRaw);
  const left = deadline !== null && requested !== null ? Math.round((deadline - requested) / 86400000) : null;
  const central = /중앙|central/.test(low(row.committeeRaw));
  const committee = /중앙|보통|central|ordinary/.test(low(row.committeeRaw));
  const limitDays = central ? 60 : 30;
  const decisionDue = addDays(row.requestedRaw, limitDays);
  const decided = parseDate(row.decidedRaw);
  const decisionOver = decisionDue !== null && decided !== null ? Math.round((decided - decisionDue) / 86400000) : null;
  const dispositionDue = addDays(row.decidedRaw, 15);
  const notified = parseDate(row.notifiedRaw);
  const dispositionOver = dispositionDue !== null && notified !== null ? Math.round((notified - dispositionDue) / 86400000) : null;
  const hearing = parseDate(row.hearingRaw);
  const notice = parseDate(row.noticeRaw);
  const noticeGap = hearing !== null && notice !== null ? Math.round((hearing - notice) / 86400000) : null;
  const present = parseNum(row.presentRaw);
  const votes = parseNum(row.votesRaw);
  const members = parseNum(row.membersRaw);
  const action = actionKind(row.actionRaw);
  const explained = parseDate(row.explainedRaw);
  const appeal = parseDate(row.appealRaw);
  const appealDays = explained !== null && appeal !== null ? Math.round((appeal - explained) / 86400000) : null;
  const amount = parseMoney(row.amountRaw);
  const fine = parseMoney(row.fineRaw);
  const surcharge = kind === "five" || /금품|향응|횡령|유용|배임|bribe|embezzl/.test(low(row.breachRaw) + " " + low(row.causeRaw));
  const fineCap = amount !== null ? amount * 5 : null;
  const caseNo = norm(row.caseNoRaw).toUpperCase();

  return {
    kind, years, deadline, requested, left, central, committee, limitDays, decisionDue, decided, decisionOver,
    dispositionDue, notified, dispositionOver, hearing, notice, noticeGap, present, votes, members,
    action, explained, appeal, appealDays, amount, fine, surcharge, fineCap,
    hasCaseNo: hasText(row.caseNoRaw),
    hasName: hasText(row.nameRaw),
    hasOrg: hasText(row.orgRaw),
    hasRank: hasText(row.rankRaw),
    hasCause: hasText(row.causeRaw),
    hasBreach: hasText(row.breachRaw),
    hasOccurred: deadline !== null,
    hasRequested: requested !== null,
    hasCommittee: committee,
    hasDecision: decided !== null,
    hasAction: action !== null,
    hasNotified: notified !== null,
    hasExplained: explained !== null,
    hasEvidence: hasText(row.evidenceRaw),
    quorumOk: present !== null && votes !== null && present >= 5 && votes > present / 2,
    quorumMissing: present === null || votes === null,
    quorumShort: present !== null && present < 5,
    voteShort: present !== null && votes !== null && votes <= present / 2,
    expired: left !== null && left < 0,
    nearExpiry: left !== null && left >= 0 && left <= 60,
    decisionLate: decisionOver !== null && decisionOver > 0,
    dispositionLate: dispositionOver !== null && dispositionOver > 0,
    noticeLate: noticeGap !== null && noticeGap < 3,
    noticeMissing: hearing !== null && notice === null,
    fineOver: surcharge && fine !== null && fineCap !== null && fine > fineCap + 1e-9,
    fineMissing: surcharge && (fine === null || fine === 0),
    fineNotDue: !surcharge && fine !== null && fine > 0,
    appealLate: appealDays !== null && appealDays > 30,
    dupCase: !!caseNo && !!ledger && ledger.get(caseNo) > 1,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const caseCount = new Map();
  for (const r of rows) {
    const k = norm(r.caseNoRaw).toUpperCase();
    if (k) caseCount.set(k, (caseCount.get(k) || 0) + 1);
  }

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r, caseCount);
    const who = r.nameRaw || r.caseNoRaw || `#${r.i}`;

    /* 1 — 사건·식별 */
    if (!c.hasCaseNo) { flag("identity", r.i); add("case_missing", "high", r.i, { sample: r.nameRaw || `#${r.i}` }); }
    if (!c.hasName) { flag("identity", r.i); add("name_missing", "high", r.i, { sample: r.caseNoRaw || `#${r.i}` }); }
    if (!c.hasOrg) { flag("identity", r.i); add("org_missing", "med", r.i, { sample: who }); }
    if (!c.hasRank) { flag("identity", r.i); add("rank_missing", "low", r.i, { sample: who }); }
    if (c.dupCase) { flag("identity", r.i); add("dup_case", "high", r.i, { sample: r.caseNoRaw }); }

    /* 2 — 징계사유·비위 */
    if (!c.hasCause) { flag("cause", r.i); add("cause_missing", "high", r.i, { sample: who }); }
    if (!c.hasBreach) { flag("cause", r.i); add("breach_missing", "high", r.i, { sample: who }); }
    if (!c.hasOccurred) { flag("cause", r.i); add("occurred_missing", "high", r.i, { sample: who }); }

    /* 3 — 징계시효 */
    if (!c.hasRequested) { flag("limitation", r.i); add("requested_missing", "high", r.i, { sample: who }); }
    if (c.expired) {
      flag("limitation", r.i);
      add("expired", "high", r.i, { sample: who, years: c.years, over: Math.abs(c.left) });
    } else if (c.nearExpiry) {
      flag("limitation", r.i);
      add("near_expiry", "med", r.i, { sample: who, left: c.left, years: c.years });
    }

    /* 4 — 위원회 절차 */
    if (!c.hasCommittee) { flag("procedure", r.i); add("committee_missing", "med", r.i, { sample: who }); }
    if (c.hearing !== null && c.notice === null) { flag("procedure", r.i); add("notice_missing", "high", r.i, { sample: who }); }
    if (c.noticeLate) {
      flag("procedure", r.i);
      add("notice_late", "med", r.i, { sample: who, gap: c.noticeGap });
    }
    if (c.quorumMissing) {
      flag("procedure", r.i);
      add("quorum_missing", "med", r.i, { sample: who });
    }
    if (c.quorumShort) {
      flag("procedure", r.i);
      add("quorum_short", "high", r.i, { sample: who, present: c.present });
    } else if (c.voteShort) {
      flag("procedure", r.i);
      add("vote_short", "high", r.i, { sample: who, votes: c.votes, present: c.present });
    }

    /* 5 — 징계 종류·부가금 */
    if (!c.hasAction) { flag("decision", r.i); add("action_missing", "high", r.i, { sample: who, got: r.actionRaw }); }
    if (c.fineOver) {
      flag("decision", r.i);
      add("fine_over", "high", r.i, { sample: who, fine: c.fine, cap: c.fineCap, amount: c.amount });
    }
    if (c.fineMissing) { flag("decision", r.i); add("fine_missing", "med", r.i, { sample: who, amount: c.amount }); }
    if (c.fineNotDue) { flag("decision", r.i); add("fine_not_due", "med", r.i, { sample: who, fine: c.fine }); }

    /* 6 — 의결·처분 기한 */
    if (c.decisionLate) {
      flag("timing", r.i);
      add("decision_late", "high", r.i, { sample: who, over: c.decisionOver, limit: c.limitDays });
    }
    if (c.dispositionLate) {
      flag("timing", r.i);
      add("disposition_late", "high", r.i, { sample: who, over: c.dispositionOver });
    }
    if (!c.hasDecision) { flag("timing", r.i); add("decision_missing", "high", r.i, { sample: who }); }
    if (!c.hasNotified) { flag("timing", r.i); add("notified_missing", "high", r.i, { sample: who }); }

    /* 7 — 설명서·소청 */
    if (!c.hasExplained) { flag("notice", r.i); add("explained_missing", "high", r.i, { sample: who }); }
    if (c.appealLate) {
      flag("notice", r.i);
      add("appeal_late", "high", r.i, { sample: who, days: c.appealDays });
    }

    /* 8 — 증빙·기록 */
    if (!c.hasEvidence) { flag("record", r.i); add("evidence_missing", "med", r.i, { sample: who }); }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r, caseCount);
    let lost = 0;
    if (!c.hasCaseNo) lost += 5;
    if (!c.hasName) lost += 4;
    if (!c.hasOrg) lost += 2;
    if (!c.hasRank) lost += 1;
    if (c.dupCase) lost += 3;
    if (!c.hasCause) lost += 4;
    if (!c.hasBreach) lost += 4;
    if (!c.hasOccurred) lost += 3;
    if (!c.hasRequested) lost += 4;
    if (c.expired) lost += 12;
    else if (c.nearExpiry) lost += 4;
    if (!c.hasCommittee) lost += 2;
    if (c.hearing !== null && c.notice === null) lost += 5;
    if (c.noticeLate) lost += 3;
    if (c.quorumShort || c.voteShort) lost += 8;
    if (c.quorumMissing) lost += 3;
    if (!c.hasAction) lost += 5;
    if (c.fineOver) lost += 6;
    if (c.fineMissing) lost += 2;
    if (c.fineNotDue) lost += 2;
    if (c.decisionLate) lost += 6;
    if (c.dispositionLate) lost += 5;
    if (!c.hasDecision) lost += 4;
    if (!c.hasNotified) lost += 4;
    if (!c.hasExplained) lost += 4;
    if (c.appealLate) lost += 4;
    if (!c.hasEvidence) lost += 2;
    rowScore.push({
      i: r.i,
      title: r.nameRaw || r.caseNoRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      years: c.years,
      left: c.left,
      action: c.action,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const blocked = rows.filter((r) => {
    const c = classifyRow(r, caseCount);
    return c.expired || c.quorumShort || c.voteShort || c.fineOver || c.decisionLate || c.dispositionLate;
  }).length;

  const stats = {
    rows: rows.length,
    cases: caseCount.size || rows.length,
    blocked,
    expired: rows.filter((r) => classifyRow(r, caseCount).expired).length,
    nearExpiry: rows.filter((r) => classifyRow(r, caseCount).nearExpiry).length,
    quorumFail: rows.filter((r) => { const c = classifyRow(r, caseCount); return c.quorumShort || c.voteShort; }).length,
    fineOver: rows.filter((r) => classifyRow(r, caseCount).fineOver).length,
    decisionLate: rows.filter((r) => classifyRow(r, caseCount).decisionLate).length,
    dispositionLate: rows.filter((r) => classifyRow(r, caseCount).dispositionLate).length,
    explainedMissing: rows.filter((r) => !classifyRow(r, caseCount).hasExplained).length,
    heavy: rows.filter((r) => isHeavy(classifyRow(r, caseCount).action)).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, blocked > 0), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

const band = (c) => {
  if (c.dupCase || !c.hasCaseNo || !c.hasName) return "identity";
  if (c.expired) return "limitation";
  if (c.quorumShort || c.voteShort) return "procedure";
  if (!c.hasCause || !c.hasBreach) return "cause";
  if (!c.hasAction) return "decision";
  if (c.fineOver) return "decision";
  if (c.decisionLate || c.dispositionLate) return "timing";
  if (!c.hasExplained) return "notice";
  if (c.appealLate) return "notice";
  if (!c.hasRequested) return "limitation";
  if (!c.hasDecision || !c.hasNotified) return "timing";
  if (c.noticeMissing || c.noticeLate || !c.hasCommittee) return "procedure";
  if (c.fineMissing || c.fineNotDue) return "decision";
  if (!c.hasEvidence) return "record";
  if (!c.hasOrg || !c.hasRank) return "identity";
  return "clear";
};

export function rowVerdict(row, ledger = null) {
  return band(classifyRow(row, ledger));
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Case no", "Subject", "Agency", "Rank", "Cause", "Breach", "Occurred", "Requested", "Committee", "Members", "Present", "Votes", "Notice", "Hearing", "Decided", "Action", "Disposed", "Reasons delivered", "Appeal", "Surcharge base", "Surcharge", "Evidence", "Note", "Verdict", "Row score"]
    : ["행", "사건번호", "대상자", "소속", "직급", "징계사유", "비위유형", "사유발생일", "의결요구일", "징계위원회", "위원수", "출석위원", "찬성", "출석통지일", "개최일", "의결일", "징계종류", "처분일", "설명서교부일", "소청청구일", "부가금대상액", "징계부가금", "증빙", "비고", "판정", "행 점수"];
  const vmap = en
    ? { identity: "identity missing", cause: "cause", limitation: "limitation", procedure: "committee", decision: "decision", timing: "timing", notice: "reasons or appeal", record: "evidence", clear: "clear" }
    : { identity: "사건·식별 없음", cause: "사유·비위 미비", limitation: "징계시효", procedure: "위원회 절차", decision: "징계 종류·부가금", timing: "의결·처분 기한", notice: "설명서·소청", record: "증빙 미비", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.caseNoRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.caseNoRaw, row.nameRaw, row.orgRaw, row.rankRaw, row.causeRaw, row.breachRaw,
      row.occurredRaw, row.requestedRaw, row.committeeRaw, row.membersRaw, row.presentRaw, row.votesRaw,
      row.noticeRaw, row.hearingRaw, row.decidedRaw, row.actionRaw, row.notifiedRaw, row.explainedRaw,
      row.appealRaw, row.amountRaw, row.fineRaw, row.evidenceRaw, row.noteRaw,
      vmap[rowVerdict(row, counts)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
