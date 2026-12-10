/*!
 * app.js — Reprimand 화면. 셈은 reprimand.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, rowVerdict, isHeavy } from "./reprimand.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rw = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const won = (v) => {
  if (v === null || v === undefined) return "—";
  if (!EN) {
    if (Math.abs(v) >= 1e8) return `${NF.format(Math.round(v / 1e7) / 10)}억`;
    if (Math.abs(v) >= 1e4) return `${NF.format(Math.round(v / 1e4))}만`;
  } else {
    if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2)}bn`;
    if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(1)}m`;
  }
  return NF.format(v);
};

const T = {
  ko: {
    ready: (s) => `사건 ${NF.format(s.stats.rows)}건 · 시효 만료 ${NF.format(s.stats.expired)} · 임박 ${NF.format(s.stats.nearExpiry)} · 정족수 미달 ${NF.format(s.stats.quorumFail)} · 부가금 초과 ${NF.format(s.stats.fineOver)} · 의결 지연 ${NF.format(s.stats.decisionLate)} · 기준 ${s.ruleDate}`,
    empty: "징계 대장을 기다리는 중입니다.",
    noDoc: "살펴볼 징계 대장이 없습니다.",
    badHeader: "머리글에서 사건번호(또는 대상자) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 의결서와 처분 기록의 원본을 확정하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      case_missing: { title: (d) => `사건번호가 없는 행 ${NF.format(d.n)}건`, text: () => `사건번호가 없으면 의결서·처분·소청 기록을 서로 맞출 수 없습니다. 접수번호나 자체 사건번호를 적으세요.` },
      name_missing: { title: (d) => `대상자가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 누구에 대한 의결인지 없으면 인사기록에 반영할 수 없습니다.` },
      org_missing: { title: (d) => `소속이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 소속이 없으면 관할 징계위원회와 처분권자를 확인할 수 없습니다.` },
      rank_missing: { title: (d) => `직급이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 직급에 따라 징계위원회 구성과 처분권자가 달라집니다.` },
      dup_case: { title: (d) => `같은 사건번호가 두 번 이상 ${NF.format(d.n)}행`, text: (d) => `“${d.sample || "—"}” 사건번호가 여러 행에 있습니다. 병합·분리된 사건인지 확인하고 번호를 나누세요.` },
      cause_missing: { title: (d) => `징계사유가 없는 행 ${NF.format(d.n)}건`, text: () => `징계사유는 의결서와 처분사유 설명서의 근거입니다. 법 제78조의 사유를 적으세요.` },
      breach_missing: { title: (d) => `비위유형이 없는 행 ${NF.format(d.n)}건`, text: () => `비위유형이 없으면 시효(3·5·10년)와 부가금 대상인지 가릴 수 없습니다.` },
      occurred_missing: { title: (d) => `사유발생일이 없는 행 ${NF.format(d.n)}건`, text: () => `사유발생일이 없으면 징계시효를 셀 수 없습니다.` },
      requested_missing: { title: (d) => `의결요구일이 없는 행 ${NF.format(d.n)}건`, text: () => `의결요구일이 없으면 시효와 의결 기한을 함께 볼 수 없습니다.` },
      expired: { title: (d) => `징계시효가 지난 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.years === undefined ? "" : `${d.years}년`} 시효로 ${d.over === undefined ? "" : NF.format(d.over)}일 넘겨 의결을 요구했습니다. 법 제83조의2는 기간이 지나면 요구하지 못하게 합니다. 감사원 조사·수사로 절차가 멈춘 사실이 있으면 종료 통보일을 확인하세요.` },
      near_expiry: { title: (d) => `징계시효가 60일 안으로 남은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.left === undefined ? "" : NF.format(d.left)}일 남았습니다(${d.years === undefined ? "" : `${d.years}년`} 시효). 의결요구 전에 조사·수사로 멈춘 기간이 있는지 확인하세요.` },
      committee_missing: { title: (d) => `징계위원회가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 보통징계위원회인지 중앙징계위원회인지에 따라 의결 기한(30일·60일)이 달라집니다.` },
      notice_missing: { title: (d) => `출석통지일이 없는 행 ${NF.format(d.n)}건`, text: () => `개최일은 있는데 출석통지 기록이 없습니다. 징계령 제10조는 개최일 3일 전까지 통지서가 도달하게 합니다.` },
      notice_late: { title: (d) => `출석통지가 개최 3일 전에 닿지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 개최일까지 ${d.gap === undefined ? "" : `${d.gap}일`}입니다. 3일 전 도달하지 않으면 진술 기회가 침해됐다는 절차 하자가 됩니다.` },
      quorum_missing: { title: (d) => `출석·찬성 인원이 없는 행 ${NF.format(d.n)}건`, text: () => `위원 5인 이상 출석과 출석위원 과반수 찬성을 확인할 수 없습니다. 의결서의 표결 기록을 옮겨 적으세요.` },
      quorum_short: { title: (d) => `위원 5인 미만이 출석한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.present === undefined ? "" : `${NF.format(d.present)}명`} 출석입니다. 징계령 제12조는 5인 이상 출석을 요구합니다.` },
      vote_short: { title: (d) => `찬성이 과반수에 못 미친 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 찬성 ${d.votes === undefined ? "" : NF.format(d.votes)}명, 출석 ${d.present === undefined ? "" : NF.format(d.present)}명입니다. 의결은 출석위원 과반수 찬성이 필요합니다.` },
      action_missing: { title: (d) => `징계 종류를 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.got || "—"}”는 법 제79조의 징계가 아닙니다. 파면·해임·강등·정직·감봉·견책 가운데 하나로 적으세요.` },
      fine_over: { title: (d) => `징계부가금이 5배를 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 부가금 ${d.fine === undefined ? "" : `${won(d.fine)}원`}, 대상액 ${d.amount === undefined ? "" : `${won(d.amount)}원`}의 5배는 ${d.cap === undefined ? "" : `${won(d.cap)}원`}입니다.` },
      fine_missing: { title: (d) => `부가금 대상인데 부가금이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 금품·향응·공금 횡령·유용은 부가금 부과 대상입니다(대상액 ${d.amount === undefined ? "—" : `${won(d.amount)}원`}).` },
      fine_not_due: { title: (d) => `부가금 대상이 아닌데 부가금이 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.fine === undefined ? "" : `${won(d.fine)}원`}이 적혀 있습니다. 금품·공금 비위가 아니면 부가금 근거를 확인하세요.` },
      decision_late: { title: (d) => `의결이 기한을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.over === undefined ? "" : `${NF.format(d.over)}일`} 넘겼습니다. 징계령 제9조는 접수일부터 30일(중앙 60일) 안에 의결하도록 정합니다.` },
      disposition_late: { title: (d) => `처분이 기한을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 의결일부터 ${d.over === undefined ? "" : `${NF.format(d.over)}일`} 뒤에 처분했습니다. 징계령 제19조는 의결서를 받은 날부터 15일 안에 처분하도록 정합니다.` },
      decision_missing: { title: (d) => `의결일이 없는 행 ${NF.format(d.n)}건`, text: () => `의결일이 없으면 처분 기한과 소청 기간을 셀 수 없습니다.` },
      notified_missing: { title: (d) => `처분일이 없는 행 ${NF.format(d.n)}건`, text: () => `징계처분을 언제 했는지 없으면 인사기록 반영과 소청 기간을 확인할 수 없습니다.` },
      explained_missing: { title: (d) => `처분사유 설명서를 교부하지 않은 행 ${NF.format(d.n)}건`, text: () => `처분사유 설명서는 처분과 함께 교부해야 합니다. 없으면 소청 기간이 시작되지 않고, 처분의 근거도 남지 않습니다.` },
      appeal_late: { title: (d) => `소청 청구가 30일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 설명서를 받은 날부터 ${d.days === undefined ? "" : NF.format(d.days)}일입니다. 법 제76조는 30일 안에 소청심사를 청구하도록 정합니다.` },
      evidence_missing: { title: (d) => `증빙이 없는 행 ${NF.format(d.n)}건`, text: () => `조사보고서·회계장부·출근기록 같은 증빙이 없으면 의결의 사실 근거를 확인할 수 없습니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 의결서와 처분 기록의 원본을 확정하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      identity: "사건번호·대상자·소속·직급을 행마다 채웁니다. 같은 사건번호가 두 번 나오지 않는지 먼저 확인하세요.",
      cause: "징계사유를 법 제78조의 사유로, 비위유형을 시효 구분(성 관련 10년·금품·공금 5년·그 밖 3년)으로 적습니다. 유형이 시효와 부가금을 가릅니다.",
      limitation: "사유발생일과 의결요구일 사이를 시효와 견줍니다. 10년·5년·3년이 지났으면 요구할 수 없고, 감사원 조사·수사로 멈춘 기간이 있으면 종료 통보일부터 1개월을 더합니다.",
      procedure: "출석통지가 개최 3일 전에 닿았는지, 위원 5인 이상이 출석했는지, 찬성이 출석위원 과반수인지 확인합니다. 하나라도 어긋나면 절차 하자가 됩니다.",
      decision: "징계 종류를 파면·해임·강등·정직·감봉·견책 가운데 하나로 적고, 금품·공금 비위에는 대상액의 5배 안에서 부가금을 의결했는지 봅니다.",
      timing: "의결은 접수일부터 30일(중앙 60일), 처분은 의결서를 받은 날부터 15일 안입니다. 넘긴 날수를 비고에 남기세요.",
      notice: "처분과 함께 처분사유 설명서를 교부하고, 30일 안의 소청 청구 기간을 안내합니다. 청구가 늦었으면 그 사유를 남깁니다.",
      record: "조사보고서·회계장부·출근기록 같은 증빙을 붙입니다. 증빙 없는 의결은 나중에 사실관계를 소명하기 어렵습니다.",
    },
    report: (r) => [
      `사건 ${NF.format(r.stats.rows)}건의 징계 의결·집행 대장을 사건·식별, 징계사유·비위, 징계시효, 위원회 절차, 징계 종류·부가금, 의결·처분 기한, 설명서·소청, 증빙·기록의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}). 중징계(파면·해임·강등·정직)는 ${NF.format(r.stats.heavy)}건입니다.`,
      `징계시효가 지난 사건은 ${NF.format(r.stats.expired)}건, 60일 안으로 남은 사건은 ${NF.format(r.stats.nearExpiry)}건, 위원 5인 미만 출석이나 과반수 미달은 ${NF.format(r.stats.quorumFail)}건, 부가금이 5배를 넘은 사건은 ${NF.format(r.stats.fineOver)}건입니다.`,
      `의결이 30·60일을 넘긴 사건은 ${NF.format(r.stats.decisionLate)}건, 처분이 15일을 넘긴 사건은 ${NF.format(r.stats.dispositionLate)}건, 처분사유 설명서가 없는 사건은 ${NF.format(r.stats.explainedMissing)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 사실과 날짜만 셉니다. 징계 양정의 적정성이나 대상자의 책임을 판정하지 않으며, 징계위원회의 의결이나 법원의 판단을 대신하지 않습니다. 기준은 국가공무원법과 공무원 징계령의 기본값이고, 지방공무원·교원·군인·경찰·소방은 근거 법령과 기간이 다를 수 있습니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “사건·식별”은 사건번호·대상자가 빠졌거나 번호가 겹친 행, “사유·비위”는 사유·유형·발생일이 빠진 행, “시효”는 기한을 넘겼거나 60일 안으로 남은 행, “절차”는 출석통지·정족수가 어긋난 행, “징계·부가금”은 종류를 알 수 없거나 부가금이 5배를 넘은 행, “기한”은 의결·처분이 늦은 행입니다.` : "—"),
    band: {
      ready: "절차 점검을 통과할 수 있는 대장 — 남은 것은 원본 기록의 확정",
      partial: "일부 자리가 어긋난 대장 — 시효와 위원회 절차부터 보세요",
      poor: "아직 징계 대장이 아닌 목록 — 사건번호·사유·발생일부터 세우세요",
      blocked: "시효 만료나 정족수 미달이 있는 대장 — 그 사건부터 다시 보세요",
    },
    verdict: { identity: "사건·식별 없음", cause: "사유·비위 미비", limitation: "징계시효", procedure: "위원회 절차", decision: "징계 종류·부가금", timing: "의결·처분 기한", notice: "설명서·소청", record: "증빙 미비", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    colTitle: "사건",
    colA: "시효",
    colB: "의결 · 처분",
    colC: "부가금",
    colD: "판정",
    limitCell: (c) => (c.left === null ? "—" : c.expired ? `만료 ${NF.format(Math.abs(c.left))}일` : `${NF.format(c.left)}일 남음`),
    timingCell: (c) => {
      const a = c.decided === null ? "의결 —" : c.decisionOver !== null && c.decisionOver > 0 ? `의결 +${NF.format(c.decisionOver)}일` : "의결 정상";
      const b = c.notified === null ? "처분 —" : c.dispositionOver !== null && c.dispositionOver > 0 ? `처분 +${NF.format(c.dispositionOver)}일` : "처분 정상";
      return `${a} · ${b}`;
    },
    fineCell: (c) => (c.fine === null ? "—" : `${won(c.fine)}${c.fineCap === null ? "" : ` / ${won(c.fineCap)}`}`),
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} cases · ${NF.format(s.stats.expired)} past limitation · ${NF.format(s.stats.nearExpiry)} near it · ${NF.format(s.stats.quorumFail)} quorum failures · ${NF.format(s.stats.fineOver)} surcharge over 5x · ${NF.format(s.stats.decisionLate)} late decisions · rules ${s.ruleDate}`,
    empty: "Waiting for a discipline register.",
    noDoc: "No discipline register to check.",
    badHeader: "No case-number (or subject) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is settling the originals of the decision and the disposition record.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      case_missing: { title: (d) => `${rw(d.n)} without a case number`, text: () => `Without a case number the decision, the disposition and any appeal cannot be matched. Record the intake or internal number.` },
      name_missing: { title: (d) => `${rw(d.n)} without a subject`, text: (d) => `“${d.sample || "—"}” — without a subject the decision cannot be entered in the personnel record.` },
      org_missing: { title: (d) => `${rw(d.n)} without an agency`, text: (d) => `“${d.sample || "—"}” — without an agency the competent committee and the appointing authority cannot be checked.` },
      rank_missing: { title: (d) => `${rw(d.n)} without a rank`, text: (d) => `“${d.sample || "—"}” — rank decides the committee and who may impose the sanction.` },
      dup_case: { title: (d) => `The same case number appears in ${rw(d.n)}`, text: (d) => `“${d.sample || "—"}” appears more than once. Check whether cases were merged or split and give each its own number.` },
      cause_missing: { title: (d) => `${rw(d.n)} without a cause`, text: () => `The cause is the basis of the decision and the statement of reasons. Record the Article 78 ground.` },
      breach_missing: { title: (d) => `${rw(d.n)} with no breach type`, text: () => `Without a breach type neither the limitation (3, 5 or 10 years) nor the surcharge can be determined.` },
      occurred_missing: { title: (d) => `${rw(d.n)} without the date of the misconduct`, text: () => `Without that date the limitation cannot be counted.` },
      requested_missing: { title: (d) => `${rw(d.n)} without a request date`, text: () => `Without the request date neither the limitation nor the decision deadline can be tested.` },
      expired: { title: (d) => `${rw(d.n)} past the limitation period`, text: (d) => `“${d.sample || "—"}” — the ${d.years === undefined ? "" : `${d.years}-year`} limitation was exceeded by ${d.over === undefined ? "" : NF.format(d.over)} days. Article 83-2 bars a request after that period. If an audit or investigation paused the procedure, check the date its closure was notified.` },
      near_expiry: { title: (d) => `${rw(d.n)} within 60 days of the limitation`, text: (d) => `“${d.sample || "—"}” — ${d.left === undefined ? "" : NF.format(d.left)} days left (${d.years === undefined ? "" : `${d.years}-year`} limitation). Check whether an audit or investigation paused the clock.` },
      committee_missing: { title: (d) => `${rw(d.n)} with no readable committee`, text: (d) => `“${d.sample || "—"}” — ordinary or central decides whether the decision deadline is 30 or 60 days.` },
      notice_missing: { title: (d) => `${rw(d.n)} without an attendance notice`, text: () => `A hearing date is recorded but no notice. Article 10 requires the notice to arrive three days before the hearing.` },
      notice_late: { title: (d) => `${rw(d.n)} where the notice did not arrive three days early`, text: (d) => `“${d.sample || "—"}” — ${d.gap === undefined ? "" : `${d.gap} days`} before the hearing. Less than three days is a procedural defect in the right to be heard.` },
      quorum_missing: { title: (d) => `${rw(d.n)} with no attendance or vote count`, text: () => `Five members present and a majority of those present cannot be verified. Copy the vote record from the decision.` },
      quorum_short: { title: (d) => `${rw(d.n)} with fewer than five members present`, text: (d) => `“${d.sample || "—"}” — ${d.present === undefined ? "" : `${NF.format(d.present)} present`}. Article 12 requires at least five.` },
      vote_short: { title: (d) => `${rw(d.n)} without a majority in favour`, text: (d) => `“${d.sample || "—"}” — ${d.votes === undefined ? "" : NF.format(d.votes)} in favour of ${d.present === undefined ? "" : NF.format(d.present)} present. A majority of those present is required.` },
      action_missing: { title: (d) => `${rw(d.n)} with an unrecognised sanction`, text: (d) => `“${d.sample || "—"}” — “${d.got || "—"}” is not one of the Article 79 sanctions. Use dismissal, removal, demotion, suspension, pay cut or reprimand.` },
      fine_over: { title: (d) => `${rw(d.n)} with a surcharge above five times`, text: (d) => `“${d.sample || "—"}” — surcharge ${d.fine === undefined ? "" : `${won(d.fine)}`} against ${d.amount === undefined ? "" : `${won(d.amount)}`} base, five times = ${d.cap === undefined ? "" : `${won(d.cap)}`}.` },
      fine_missing: { title: (d) => `${rw(d.n)} that should carry a surcharge but does not`, text: (d) => `“${d.sample || "—"}” — gifts and embezzlement of public funds require a surcharge (base ${d.amount === undefined ? "—" : `${won(d.amount)}`}).` },
      fine_not_due: { title: (d) => `${rw(d.n)} with a surcharge where none is due`, text: (d) => `“${d.sample || "—"}” — ${d.fine === undefined ? "" : `${won(d.fine)}`} recorded. Check the basis if the breach is not gifts or public funds.` },
      decision_late: { title: (d) => `${rw(d.n)} decided after the deadline`, text: (d) => `“${d.sample || "—"}” — ${d.over === undefined ? "" : `${NF.format(d.over)} days`} late. Article 9 allows 30 days from receipt, 60 for the central committee.` },
      disposition_late: { title: (d) => `${rw(d.n)} disposed after the deadline`, text: (d) => `“${d.sample || "—"}” — ${d.over === undefined ? "" : `${NF.format(d.over)} days`} after the decision. Article 19 allows 15 days from receipt of the decision.` },
      decision_missing: { title: (d) => `${rw(d.n)} without a decision date`, text: () => `Without a decision date the disposition deadline and the appeal period cannot be counted.` },
      notified_missing: { title: (d) => `${rw(d.n)} without a disposition date`, text: () => `Without it the personnel record and the appeal period cannot be checked.` },
      explained_missing: { title: (d) => `${rw(d.n)} without a statement of reasons`, text: () => `The statement of reasons must be delivered with the sanction. Without it the appeal period does not start and the basis is not on record.` },
      appeal_late: { title: (d) => `${rw(d.n)} appealed after 30 days`, text: (d) => `“${d.sample || "—"}” — ${d.days === undefined ? "" : NF.format(d.days)} days after delivery. Article 76 allows 30 days to request a review.` },
      evidence_missing: { title: (d) => `${rw(d.n)} without evidence`, text: () => `Without an investigation report, ledger or attendance record the factual basis of the decision cannot be checked.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is settling the originals of the decision and the disposition record.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      identity: "Fill the case number, subject, agency and rank on every row. Check first that no case number appears twice.",
      cause: "Record the cause as an Article 78 ground and the breach as its limitation class (sexual 10 years, gifts or public funds 5, other 3). The type decides both limitation and surcharge.",
      limitation: "Set the misconduct date against the request date. Beyond 10, 5 or 3 years no request may be made; where an audit or investigation paused it, add one month from the closure notice.",
      procedure: "Check that the notice arrived three days before the hearing, at least five members were present and a majority voted in favour. Any gap is a procedural defect.",
      decision: "Write the sanction as dismissal, removal, demotion, suspension, pay cut or reprimand, and for gifts or public funds check a surcharge within five times the base was decided.",
      timing: "Decide within 30 days of receipt (60 for the central committee) and dispose within 15 days of the decision. Note the days over.",
      notice: "Deliver the statement of reasons with the sanction and tell the person of the 30-day appeal window. If an appeal came late, record why.",
      record: "Attach the investigation report, ledger or attendance record. A decision without evidence is hard to defend later.",
    },
    report: (r) => [
      `The discipline register of ${NF.format(r.stats.rows)} cases was judged on case and identity, cause and breach, limitation, committee procedure, decision and surcharge, decision and disposition timing, reasons and appeal, and evidence (rules ${r.ruleDate}). ${NF.format(r.stats.heavy)} are heavy sanctions (dismissal, removal, demotion, suspension).`,
      `${NF.format(r.stats.expired)} are past the limitation period, ${NF.format(r.stats.nearExpiry)} are within 60 days of it, ${NF.format(r.stats.quorumFail)} failed the five-member quorum or the majority vote, and ${NF.format(r.stats.fineOver)} set a surcharge above five times the base.`,
      `${NF.format(r.stats.decisionLate)} were decided after the 30 or 60-day limit, ${NF.format(r.stats.dispositionLate)} were disposed after 15 days, and ${NF.format(r.stats.explainedMissing)} have no statement of reasons on record.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts the facts and dates the register records. It does not judge whether a sanction was proportionate or hold the subject responsible, and does not replace a committee decision or a court ruling. The criteria are the defaults of the State Public Officials Act and the Public Officials Disciplinary Decree; local officials, teachers, military, police and fire services may differ. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Case” is a row missing number or subject, or with a repeated number; “Cause” a row missing cause, type or date; “Limitation” one past its period or within 60 days; “Procedure” a notice or quorum defect; “Sanction” an unrecognised sanction or a surcharge above five times; “Timing” a late decision or disposition.` : "—"),
    band: {
      ready: "A register that passes the procedure check — what remains is the originals",
      partial: "A register with gaps — start with limitation and committee procedure",
      poor: "Not yet a discipline register — rebuild case numbers, causes and dates",
      blocked: "A register with an expired limitation or a quorum failure — start with those cases",
    },
    verdict: { identity: "identity missing", cause: "cause or breach", limitation: "limitation", procedure: "committee procedure", decision: "sanction or surcharge", timing: "decision or disposition timing", notice: "reasons or appeal", record: "evidence", clear: "clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    colTitle: "Case",
    colA: "Limitation",
    colB: "Decision · disposition",
    colC: "Surcharge",
    colD: "Verdict",
    limitCell: (c) => (c.left === null ? "—" : c.expired ? `expired ${NF.format(Math.abs(c.left))} d` : `${NF.format(c.left)} d left`),
    timingCell: (c) => {
      const a = c.decided === null ? "decision —" : c.decisionOver !== null && c.decisionOver > 0 ? `decision +${NF.format(c.decisionOver)} d` : "decision ok";
      const b = c.notified === null ? "disposition —" : c.dispositionOver !== null && c.dispositionOver > 0 ? `disposition +${NF.format(c.dispositionOver)} d` : "disposition ok";
      return `${a} · ${b}`;
    },
    fineCell: (c) => (c.fine === null ? "—" : `${won(c.fine)}${c.fineCap === null ? "" : ` / ${won(c.fineCap)}`}`),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-overdue", "#k-work", "#k-path"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-overdue").textContent = t.countCell(r.stats.expired);
  $("#k-work").textContent = t.countCell(r.stats.quorumFail);
  $("#k-path").textContent = t.countCell(r.stats.fineOver);
}

function flagsOf(row, ledger = null) {
  const c = classifyRow(row, ledger);
  return {
    identity: !c.hasCaseNo || !c.hasName || !c.hasOrg || !c.hasRank || c.dupCase,
    cause: !c.hasCause || !c.hasBreach || !c.hasOccurred,
    limitation: c.expired || c.nearExpiry || !c.hasRequested,
    procedure: !c.hasCommittee || c.noticeMissing || c.noticeLate || c.quorumMissing || c.quorumShort || c.voteShort,
    decision: !c.hasAction || c.fineOver || c.fineMissing || c.fineNotDue,
    timing: c.decisionLate || c.dispositionLate || !c.hasDecision || !c.hasNotified,
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const caseCount = new Map();
  for (const row of r.rows) {
    const k = String(row.caseNoRaw || "").trim().toUpperCase();
    if (k) caseCount.set(k, (caseCount.get(k) || 0) + 1);
  }
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row, caseCount)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const who = clip(row.nameRaw || row.caseNoRaw || "—", 22);
    const cells = [
      [who, ""],
      [t.limitCell(c), c.expired || c.nearExpiry ? "bad" : ""],
      [t.timingCell(c), c.decisionLate || c.dispositionLate ? "bad" : ""],
      [t.fineCell(c), c.fineOver ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("reprimand-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "reprimand", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("reprimand-register.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Discipline register check — Reprimand" : "징계 대장 점검 — Reprimand"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("reprimand-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("reprimand-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
