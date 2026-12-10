/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Reprimand — 이 징계, 절차가 서 있나": "Reprimand — does this sanction stand on procedure?",
"징계 대장 넣기로 바로 가기": "Skip to the discipline register",
"Reprimand 홈": "Reprimand home",
"징계 의결·집행": "Discipline decisions and dispositions",
"주요 섹션": "Main sections",
"대장": "Register",
"판정": "Verdict",
"사건별": "By case",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"이 징계,": "Does this sanction",
"절차가 서 있나": "stand on procedure?",
"징계는 사유가 있어도 절차가 서지 않으면 흔들립니다. 시효는 사유가 성 관련이면 10년, 금품·향응이나 공금 횡령·유용이면 5년, 그 밖이면 3년이고, 그 기간이 지나면 의결을 요구할 수 없습니다. 징계위원회는 위원 5인 이상이 출석하고 출석위원 과반수가 찬성해야 하며, 출석통지서는 개최일 3일 전까지 닿아야 합니다. 의결은 요구서를 받은 날부터 30일(중앙징계위원회는 60일) 안에, 처분은 의결서를 받은 날부터 15일 안에 해야 하고, 처분사유 설명서를 교부해야 소청 30일이 시작됩니다. 금품·공금 비위에는 대상액의 5배 안에서 부가금을 의결합니다. 이 도구는 징계 대장을 이 기간과 정족수에 견주어, 어긋난 사건을 행 번호로 먼저 짚습니다. 의결 전에, 또는 감사 지적을 받기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.": "A sanction with a good cause still falls if the procedure does not stand. The limitation is 10 years for sexual misconduct, 5 for gifts, entertainment or embezzlement of public funds, and 3 for anything else; after it no decision may be requested. Five committee members must be present and a majority of those present must vote in favour, and the attendance notice must arrive three days before the hearing. A decision is due within 30 days of receiving the request (60 for the central committee), the disposition within 15 days of the decision, and the statement of reasons must be delivered for the 30-day appeal to start. Gifts and public funds carry a surcharge within five times the base. This tool sets a discipline register against those periods and quorums and points to the cases that do not match, row by row. Run it before a decision, or before an audit finding arrives. The register is neither stored nor sent.",
"바로 점검하기": "Try the sample",
"내 대장 넣기": "Check my own register",
"점검 기준": "How it checks",
"표본 사건": "sample cases",
"점검 신호": "check signals",
"대장 항목": "register fields",
"전송": "sent",
"표본 징계 대장 점검 요약": "Sample discipline register, verdict summary",
"표본 · 가상 징계 사건 12건": "Sample · 12 fictional cases",
"12행 · 23열": "12 rows · 23 fields",
"지적 14건": "14 findings",
"사건별 판정 분포 — 정상 6 · 시효와 절차 3 · 징계와 기한 2 · 식별과 기록 1": "Verdict mix — 6 sound · 3 limitation or procedure · 2 sanction or timing · 1 identity or record",
"정상": "Sound",
"시효·절차": "Limitation & procedure",
"징계·기한": "Sanction & timing",
"식별·기록": "Identity & record",
"사건": "Case",
"맞지 않는 자리": "Where it does not stand",
"김시효 · 감사담당관": "Kim Si-hyo · Audit office",
"징계시효 만료": "Limitation expired",
"3년 지나 5년 뒤 요구": "Requested 5 years on a 3-year limit",
"이정족 · 기록관리과": "Lee Jeong-jok · Records",
"정족수 미달": "Quorum failed",
"위원 4명 출석 (5인 필요)": "4 members present (5 required)",
"박부가 · 재정과": "Park Bu-ga · Finance",
"부가금 5배 초과": "Surcharge over 5x",
"1,500만 원 / 한도 1,000만 원": "KRW 15m / cap KRW 10m",
"시효 만료": "Past limitation",
"부가금 초과": "Surcharge over 5x",
"01 — 대장": "01 — Register",
"사건 한 건에 한 줄이면 됩니다": "One line per case is enough",
"머리글 한 줄과 사건 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 징계 대장을 붙여넣어도 됩니다. 비위유형은 “성희롱·성폭력·성매매·금품·향응·공금 횡령·유용·기타”처럼 적습니다 — 유형이 시효(10·5·3년)와 부가금 대상을 가릅니다. 징계위원회는 “보통” 또는 “중앙”으로 적고, 위원수·출석위원·찬성을 숫자로 적습니다. 출석통지일과 개최일, 의결요구일·의결일·처분일을 넣으면 3일·30일·60일·15일을 각각 셉니다. 부가금은 대상액과 의결한 부가금을 함께 적어 5배를 넘는지 봅니다. 날짜는 2026-10-01 형식이 가장 안전합니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per case. Commas and tabs both work, and a discipline register copied from Excel pastes straight in. Write the breach type as sexual harassment, sexual violence, prostitution, gifts, entertainment, embezzlement of public funds or other — the type decides the limitation (10, 5 or 3 years) and whether a surcharge applies. Write the committee as ordinary or central, with members, present and votes as numbers. With the notice, hearing, request, decision and disposition dates the tool counts 3, 30, 60 and 15 days. Record the surcharge base and the surcharge decided to see whether five times was passed. Dates in 2026-10-01 form are safest. The register is read inside the browser only.",
"징계 의결·집행 대장": "Discipline decision and disposition register",
"대장 파일 고르기": "Choose a register file",
"표본 — 어긋난 징계 대장": "Sample — a register that does not stand",
"표본 — 맞게 선 대장": "Sample — a register that does",
"점검하기": "Check",
"비우기": "Clear",
"머리글 예 — 사건번호, 대상자, 소속, 직급, 징계사유, 비위유형, 사유발생일, 의결요구일, 징계위원회, 위원수, 출석위원, 찬성, 출석통지일, 개최일, 의결일, 징계종류, 처분일, 설명서교부일, 소청청구일, 부가금대상액, 징계부가금, 증빙, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — case no, subject, agency, rank, cause, breach, occurred, requested, committee, members, present, votes, notice, hearing, decided, action, disposed, reasons delivered, appeal, surcharge base, surcharge, evidence, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 대장은 그 기간을 지켰는가": "Did this register keep those periods?",
"여덟 신호는 각각 다른 자리를 봅니다. 사건·식별은 사건번호와 대상자로 특정할 수 있는가, 징계사유·비위는 사유와 유형·발생일이 있는가, 징계시효는 요구일이 3·5·10년 안인가, 위원회 절차는 출석통지 3일 전·위원 5인 이상·과반수 찬성인가, 징계 종류·부가금은 법 제79조의 여섯 가운데 하나이고 부가금이 5배 안인가, 의결·처분 기한은 30·60일과 15일 안인가, 설명서·소청은 처분사유 설명서가 교부되고 소청이 30일 안인가, 증빙·기록은 조사보고서·회계장부가 붙었는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks at a different place. Case and identity: can it be fixed by case number and subject? Cause and breach: are the ground, the type and the date recorded? Limitation: was the request made within 3, 5 or 10 years? Committee procedure: notice three days early, five members present, a majority in favour? Decision and surcharge: one of the six Article 79 sanctions, with a surcharge within five times? Decision and disposition timing: within 30 or 60 days, and 15? Reasons and appeal: was the statement of reasons delivered and the appeal filed within 30 days? Evidence: is the investigation report or ledger attached? Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 사건별": "03 — By case",
"어느 사건부터 다시 볼까": "Which case to look at first",
"막대 하나가 사건 한 건이고, 길이는 그 행에 식별·사유·시효·절차·징계·기한·설명서·증빙이 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 절차 점검을 통과하지 못한 사건”입니다. 시효가 지난 사건과 정족수가 서지 않은 사건부터 손대면, 의결을 다시 해야 하는 사건과 기록만 고칠 사건을 나눌 수 있습니다.": "One bar is one case, and its length is how much identity, cause, limitation, procedure, sanction, timing, reasons and evidence that row carries. A low row is a case that cannot yet pass a procedure check. Starting with cases past their limitation and cases without a quorum splits the list into cases that need a new decision and cases where only the record changes.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"사건·시효·징계": "Case, limitation, sanction",
"문제 유형 필터": "Issue filter",
"사건·식별": "Case & id",
"사유·비위": "Cause & breach",
"시효": "Limitation",
"절차": "Procedure",
"징계·부가금": "Sanction & surcharge",
"기한": "Timing",
"의결 · 처분": "Decision · disposition",
"부가금": "Surcharge",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 시효가 지난 사건은 요구 자체를 다시 보고, 감사원 조사·수사로 멈춘 기간이 있었는지 종료 통보일을 확인합니다. 정족수가 서지 않은 사건은 위원 구성과 표결 기록을 다시 맞추고, 부가금이 5배를 넘은 사건은 대상액과 의결 금액을 다시 계산합니다. 의결·처분이 늦은 사건은 늦은 날수와 사유를 비고에 남기고, 설명서가 없는 사건은 처분과 함께 교부했는지 확인하세요. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. For a case past its limitation, review the request itself and check the closure date of any audit or investigation that paused the clock. For a case without a quorum, re-check the panel and the vote record; for a surcharge over five times, recompute the base and the amount decided. For a late decision or disposition, note the days over and why; for a missing statement of reasons, check it was delivered with the sanction. After fixing, run the same register again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 건 가운데 몇 건인지, 어떤 기간과 정족수로 보았는지를 함께 적습니다. 이 보고서는 징계 양정의 적정성이나 대상자의 책임을 판정하지 않고, 의결과 처분을 다시 볼 자리를 정리할 뿐입니다.": "How many out of how many, and against which periods and quorum. The report does not judge whether a sanction was proportionate or hold the subject responsible; it lists what to look at again in the decision and the disposition.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"징계시효는 비위가 가른다": "The breach sets the limitation",
"「국가공무원법」 제83조의2①은 징계의결 요구의 시효를 정합니다 — 성매매 금지행위·성폭력범죄·아동청소년 대상 성범죄·성희롱은 10년, 제78조의2① 각 호(금품·향응, 예산·기금·국고금·보조금·국유·공유재산의 횡령·배임·절도·사기·유용)는 5년, 그 밖의 사유는 3년입니다. 같은 조②는 감사원 조사·수사로 절차를 진행하지 못해 기간이 지나거나 1개월 미만으로 남으면 조사·수사 종료 통보를 받은 날부터 1개월이 지난 날에 끝나는 것으로 봅니다.": "Article 83-2① of the State Public Officials Act sets the limitation on requesting a decision — 10 years for prostitution, sexual violence, sexual offences against children and sexual harassment; 5 years for the grounds in Article 78-2① (gifts or entertainment, and embezzlement, breach of trust, theft, fraud or misuse of budgets, funds, treasury money, subsidies, state or public property); 3 years for anything else. Paragraph ② treats the period as ending one month after notice of the closure of an audit or investigation when that procedure prevented a timely request or left less than a month.",
"5인 이상, 과반수, 사흘 전": "Five members, a majority, three days before",
"「공무원 징계령」 제12조①은 위원 5인 이상의 출석과 출석위원 과반수의 찬성으로 의결하도록 정합니다. 제10조①은 개최일 3일 전까지 출석통지서가 도달하게 하고, 제9조①은 요구서를 접수한 날부터 30일(중앙징계위원회는 60일) 안에 의결하도록 정합니다. 제19조①은 처분권자가 의결서를 받은 날부터 15일 안에 징계처분을 하고 처분사유 설명서를 교부하도록 정합니다.": "Article 12① of the Public Officials Disciplinary Decree requires at least five members present and a majority of those present in favour. Article 10① requires the attendance notice to arrive three days before the hearing, Article 9① requires a decision within 30 days of receiving the request (60 for the central committee), and Article 19① requires the disposition and the statement of reasons within 15 days of receiving the decision.",
"여섯 가지 징계, 다섯 배 부가금, 서른 날 소청": "Six sanctions, five times the surcharge, thirty days to appeal",
"법 제79조의 징계는 파면·해임·강등·정직·감봉·견책 여섯입니다. 제78조의2는 금품·향응 수수와 공금 횡령·유용에 대해 취득·제공한 금전이나 재산상 이익의 5배 내에서 징계부가금을 부과하도록 정합니다. 제76조①은 처분사유 설명서를 받은 날부터 30일 안에 소청심사를 청구할 수 있게 하고, 「행정소송법」 제20조는 소청 결정서를 송달받은 날부터 90일 안에 행정소송을 제기할 수 있게 합니다. 지방공무원·교원·군인·경찰·소방은 근거 법령과 기간이 다를 수 있습니다.": "Article 79 sets six sanctions: dismissal, removal, demotion, suspension, pay cut and reprimand. Article 78-2 requires a surcharge within five times the money or benefit received or given for gifts, entertainment and embezzlement of public funds. Article 76① allows a review request within 30 days of receiving the statement of reasons, and Article 20 of the Administrative Litigation Act allows a court action within 90 days of the review decision. Local officials, teachers, the military, police and fire services may differ under their own statutes.",
"낮은 점수는 “이 대장은 아직 징계 절차 점검을 통과하지 못했다”는 뜻입니다. 징계 양정의 적정성이나 대상자의 책임에 대한 판단이 아니며, 징계위원회의 의결이나 법원의 판단을 대신하지 않습니다. 기관의 규정이 다른 기간을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “this register cannot yet pass a discipline procedure check”. It is not a judgment on whether a sanction was proportionate or on the subject's responsibility, and does not replace a committee decision or a court ruling. Where an institution's rule sets another period, that period prevails. This page is not an audit or a staff appraisal.",
"공무원 징계 대장을 여덟 신호와 견주어, 징계시효·정족수·출석통지·의결과 처분 기한·부가금 5배·설명서와 소청의 어긋난 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares a public official discipline register against eight signals and points, row by row, to gaps in limitation, quorum, the attendance notice, decision and disposition deadlines, the five-times surcharge, the statement of reasons and the appeal. The register is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Reprimand — does this sanction stand on procedure?";
  var META_EN = {"og:locale": "en_US", "og:title": "Does this sanction stand on procedure?", "og:description": "Limitation of 3, 5 or 10 years, five members and a majority, 30 or 60 days to decide and 15 to dispose, a surcharge within five times. Eight signals on a discipline register. Never sent.", "twitter:title": "Reprimand — does this sanction stand on procedure?", "twitter:description": "Limitation, quorum, attendance notice, decision and disposition deadlines, five-times surcharge, reasons and a 30-day appeal. Eight signals on a discipline register.", "og:image:alt": "Reprimand screen — eight signals on a public official discipline register"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
