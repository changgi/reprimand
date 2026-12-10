#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열과 영어판을 짝지어 data/i18n-pairs.json 과 i18n.js 를 만든다.

사용법: python3 _mk_i18n.py          (누락 보고)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent
TEMPLATE = ROOT / "scripts/i18n.template.js"

TITLE_EN = "Reprimand — does this sanction stand on procedure?"
META_EN = {
    "og:locale": "en_US",
    "og:title": "Does this sanction stand on procedure?",
    "og:description": "Limitation of 3, 5 or 10 years, five members and a majority, 30 or 60 days to decide and 15 to dispose, a surcharge within five times. Eight signals on a discipline register. Never sent.",
    "twitter:title": "Reprimand — does this sanction stand on procedure?",
    "twitter:description": "Limitation, quorum, attendance notice, decision and disposition deadlines, five-times surcharge, reasons and a 30-day appeal. Eight signals on a discipline register.",
    "og:image:alt": "Reprimand screen — eight signals on a public official discipline register",
}

TR = {
    "Reprimand — 이 징계, 절차가 서 있나": TITLE_EN,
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
    "징계는 사유가 있어도 절차가 서지 않으면 흔들립니다. 시효는 사유가 성 관련이면 10년, 금품·향응이나 공금 횡령·유용이면 5년, 그 밖이면 3년이고, 그 기간이 지나면 의결을 요구할 수 없습니다. 징계위원회는 위원 5인 이상이 출석하고 출석위원 과반수가 찬성해야 하며, 출석통지서는 개최일 3일 전까지 닿아야 합니다. 의결은 요구서를 받은 날부터 30일(중앙징계위원회는 60일) 안에, 처분은 의결서를 받은 날부터 15일 안에 해야 하고, 처분사유 설명서를 교부해야 소청 30일이 시작됩니다. 금품·공금 비위에는 대상액의 5배 안에서 부가금을 의결합니다. 이 도구는 징계 대장을 이 기간과 정족수에 견주어, 어긋난 사건을 행 번호로 먼저 짚습니다. 의결 전에, 또는 감사 지적을 받기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.":
        "A sanction with a good cause still falls if the procedure does not stand. The limitation is 10 years for sexual misconduct, 5 for gifts, entertainment or embezzlement of public funds, and 3 for anything else; after it no decision may be requested. Five committee members must be present and a majority of those present must vote in favour, and the attendance notice must arrive three days before the hearing. A decision is due within 30 days of receiving the request (60 for the central committee), the disposition within 15 days of the decision, and the statement of reasons must be delivered for the 30-day appeal to start. Gifts and public funds carry a surcharge within five times the base. This tool sets a discipline register against those periods and quorums and points to the cases that do not match, row by row. Run it before a decision, or before an audit finding arrives. The register is neither stored nor sent.",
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
    "머리글 한 줄과 사건 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 징계 대장을 붙여넣어도 됩니다. 비위유형은 “성희롱·성폭력·성매매·금품·향응·공금 횡령·유용·기타”처럼 적습니다 — 유형이 시효(10·5·3년)와 부가금 대상을 가릅니다. 징계위원회는 “보통” 또는 “중앙”으로 적고, 위원수·출석위원·찬성을 숫자로 적습니다. 출석통지일과 개최일, 의결요구일·의결일·처분일을 넣으면 3일·30일·60일·15일을 각각 셉니다. 부가금은 대상액과 의결한 부가금을 함께 적어 5배를 넘는지 봅니다. 날짜는 2026-10-01 형식이 가장 안전합니다. 대장은 브라우저 안에서만 읽습니다.":
        "A header line, then one line per case. Commas and tabs both work, and a discipline register copied from Excel pastes straight in. Write the breach type as sexual harassment, sexual violence, prostitution, gifts, entertainment, embezzlement of public funds or other — the type decides the limitation (10, 5 or 3 years) and whether a surcharge applies. Write the committee as ordinary or central, with members, present and votes as numbers. With the notice, hearing, request, decision and disposition dates the tool counts 3, 30, 60 and 15 days. Record the surcharge base and the surcharge decided to see whether five times was passed. Dates in 2026-10-01 form are safest. The register is read inside the browser only.",
    "징계 의결·집행 대장": "Discipline decision and disposition register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 어긋난 징계 대장": "Sample — a register that does not stand",
    "표본 — 맞게 선 대장": "Sample — a register that does",
    "점검하기": "Check",
    "비우기": "Clear",
    "머리글 예 — 사건번호, 대상자, 소속, 직급, 징계사유, 비위유형, 사유발생일, 의결요구일, 징계위원회, 위원수, 출석위원, 찬성, 출석통지일, 개최일, 의결일, 징계종류, 처분일, 설명서교부일, 소청청구일, 부가금대상액, 징계부가금, 증빙, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.":
        "Header example — case no, subject, agency, rank, cause, breach, occurred, requested, committee, members, present, votes, notice, hearing, decided, action, disposed, reasons delivered, appeal, surcharge base, surcharge, evidence, note. Similar column names are recognised; missing ones are skipped.",
    "02 — 판정": "02 — Verdict",
    "이 대장은 그 기간을 지켰는가": "Did this register keep those periods?",
    "여덟 신호는 각각 다른 자리를 봅니다. 사건·식별은 사건번호와 대상자로 특정할 수 있는가, 징계사유·비위는 사유와 유형·발생일이 있는가, 징계시효는 요구일이 3·5·10년 안인가, 위원회 절차는 출석통지 3일 전·위원 5인 이상·과반수 찬성인가, 징계 종류·부가금은 법 제79조의 여섯 가운데 하나이고 부가금이 5배 안인가, 의결·처분 기한은 30·60일과 15일 안인가, 설명서·소청은 처분사유 설명서가 교부되고 소청이 30일 안인가, 증빙·기록은 조사보고서·회계장부가 붙었는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.":
        "Each of the eight signals looks at a different place. Case and identity: can it be fixed by case number and subject? Cause and breach: are the ground, the type and the date recorded? Limitation: was the request made within 3, 5 or 10 years? Committee procedure: notice three days early, five members present, a majority in favour? Decision and surcharge: one of the six Article 79 sanctions, with a surcharge within five times? Decision and disposition timing: within 30 or 60 days, and 15? Reasons and appeal: was the statement of reasons delivered and the appeal filed within 30 days? Evidence: is the investigation report or ledger attached? Each signal loses points in proportion to the rows it catches.",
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
    "막대 하나가 사건 한 건이고, 길이는 그 행에 식별·사유·시효·절차·징계·기한·설명서·증빙이 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 절차 점검을 통과하지 못한 사건”입니다. 시효가 지난 사건과 정족수가 서지 않은 사건부터 손대면, 의결을 다시 해야 하는 사건과 기록만 고칠 사건을 나눌 수 있습니다.":
        "One bar is one case, and its length is how much identity, cause, limitation, procedure, sanction, timing, reasons and evidence that row carries. A low row is a case that cannot yet pass a procedure check. Starting with cases past their limitation and cases without a quorum splits the list into cases that need a new decision and cases where only the record changes.",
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
    "점수를 가장 많이 잃은 신호부터 정합니다. 시효가 지난 사건은 요구 자체를 다시 보고, 감사원 조사·수사로 멈춘 기간이 있었는지 종료 통보일을 확인합니다. 정족수가 서지 않은 사건은 위원 구성과 표결 기록을 다시 맞추고, 부가금이 5배를 넘은 사건은 대상액과 의결 금액을 다시 계산합니다. 의결·처분이 늦은 사건은 늦은 날수와 사유를 비고에 남기고, 설명서가 없는 사건은 처분과 함께 교부했는지 확인하세요. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.":
        "Start with the signal that lost the most. For a case past its limitation, review the request itself and check the closure date of any audit or investigation that paused the clock. For a case without a quorum, re-check the panel and the vote record; for a surcharge over five times, recompute the base and the amount decided. For a late decision or disposition, note the days over and why; for a missing statement of reasons, check it was delivered with the sanction. After fixing, run the same register again and note how the score and the finding count moved.",
    "확인 목록": "Check list",
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions beside the numbers",
    "몇 건 가운데 몇 건인지, 어떤 기간과 정족수로 보았는지를 함께 적습니다. 이 보고서는 징계 양정의 적정성이나 대상자의 책임을 판정하지 않고, 의결과 처분을 다시 볼 자리를 정리할 뿐입니다.":
        "How many out of how many, and against which periods and quorum. The report does not judge whether a sanction was proportionate or hold the subject responsible; it lists what to look at again in the decision and the disposition.",
    "문장 복사": "Copy text",
    "Markdown 저장": "Save Markdown",
    "TXT 저장": "Save TXT",
    "JSON 저장": "Save JSON",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "징계시효는 비위가 가른다": "The breach sets the limitation",
    "「국가공무원법」 제83조의2①은 징계의결 요구의 시효를 정합니다 — 성매매 금지행위·성폭력범죄·아동청소년 대상 성범죄·성희롱은 10년, 제78조의2① 각 호(금품·향응, 예산·기금·국고금·보조금·국유·공유재산의 횡령·배임·절도·사기·유용)는 5년, 그 밖의 사유는 3년입니다. 같은 조②는 감사원 조사·수사로 절차를 진행하지 못해 기간이 지나거나 1개월 미만으로 남으면 조사·수사 종료 통보를 받은 날부터 1개월이 지난 날에 끝나는 것으로 봅니다.":
        "Article 83-2① of the State Public Officials Act sets the limitation on requesting a decision — 10 years for prostitution, sexual violence, sexual offences against children and sexual harassment; 5 years for the grounds in Article 78-2① (gifts or entertainment, and embezzlement, breach of trust, theft, fraud or misuse of budgets, funds, treasury money, subsidies, state or public property); 3 years for anything else. Paragraph ② treats the period as ending one month after notice of the closure of an audit or investigation when that procedure prevented a timely request or left less than a month.",
    "5인 이상, 과반수, 사흘 전": "Five members, a majority, three days before",
    "「공무원 징계령」 제12조①은 위원 5인 이상의 출석과 출석위원 과반수의 찬성으로 의결하도록 정합니다. 제10조①은 개최일 3일 전까지 출석통지서가 도달하게 하고, 제9조①은 요구서를 접수한 날부터 30일(중앙징계위원회는 60일) 안에 의결하도록 정합니다. 제19조①은 처분권자가 의결서를 받은 날부터 15일 안에 징계처분을 하고 처분사유 설명서를 교부하도록 정합니다.":
        "Article 12① of the Public Officials Disciplinary Decree requires at least five members present and a majority of those present in favour. Article 10① requires the attendance notice to arrive three days before the hearing, Article 9① requires a decision within 30 days of receiving the request (60 for the central committee), and Article 19① requires the disposition and the statement of reasons within 15 days of receiving the decision.",
    "여섯 가지 징계, 다섯 배 부가금, 서른 날 소청": "Six sanctions, five times the surcharge, thirty days to appeal",
    "법 제79조의 징계는 파면·해임·강등·정직·감봉·견책 여섯입니다. 제78조의2는 금품·향응 수수와 공금 횡령·유용에 대해 취득·제공한 금전이나 재산상 이익의 5배 내에서 징계부가금을 부과하도록 정합니다. 제76조①은 처분사유 설명서를 받은 날부터 30일 안에 소청심사를 청구할 수 있게 하고, 「행정소송법」 제20조는 소청 결정서를 송달받은 날부터 90일 안에 행정소송을 제기할 수 있게 합니다. 지방공무원·교원·군인·경찰·소방은 근거 법령과 기간이 다를 수 있습니다.":
        "Article 79 sets six sanctions: dismissal, removal, demotion, suspension, pay cut and reprimand. Article 78-2 requires a surcharge within five times the money or benefit received or given for gifts, entertainment and embezzlement of public funds. Article 76① allows a review request within 30 days of receiving the statement of reasons, and Article 20 of the Administrative Litigation Act allows a court action within 90 days of the review decision. Local officials, teachers, the military, police and fire services may differ under their own statutes.",
    "낮은 점수는 “이 대장은 아직 징계 절차 점검을 통과하지 못했다”는 뜻입니다. 징계 양정의 적정성이나 대상자의 책임에 대한 판단이 아니며, 징계위원회의 의결이나 법원의 판단을 대신하지 않습니다. 기관의 규정이 다른 기간을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.":
        "A low score means “this register cannot yet pass a discipline procedure check”. It is not a judgment on whether a sanction was proportionate or on the subject's responsibility, and does not replace a committee decision or a court ruling. Where an institution's rule sets another period, that period prevails. This page is not an audit or a staff appraisal.",
    "공무원 징계 대장을 여덟 신호와 견주어, 징계시효·정족수·출석통지·의결과 처분 기한·부가금 5배·설명서와 소청의 어긋난 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.":
        "A static page that compares a public official discipline register against eight signals and points, row by row, to gaps in limitation, quorum, the attendance notice, decision and disposition deadlines, the five-times surcharge, the statement of reasons and the appeal. The register is neither stored nor sent anywhere.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page",
}


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.nodes: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        for k, v in attrs:
            if k in ("aria-label", "title", "alt", "placeholder") and v and re.search(r"[\uac00-\ud7af]", v):
                self.nodes.append(re.sub(r"\s+", " ", v).strip())

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1

    def handle_data(self, d):
        if self.skip:
            return
        s = re.sub(r"\s+", " ", d).strip()
        if s and re.search(r"[\uac00-\ud7af]", s):
            self.nodes.append(s)


def main() -> int:
    p = P()
    p.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    nodes = list(dict.fromkeys(p.nodes))
    missing = [n for n in nodes if n not in TR]
    extra = [k for k in TR if k not in nodes]
    print(f"nodes {len(nodes)} · translated {len(nodes) - len(missing)} · missing {len(missing)} · unused {len(extra)}")
    for m in missing:
        print("  MISSING:", m[:90])
    for e in extra:
        print("  UNUSED:", e[:90])
    if missing:
        return 1

    pairs = {"title": TITLE_EN, "meta": META_EN, "dict": {k: TR[k] for k in nodes}}
    (ROOT / "data/i18n-pairs.json").write_text(json.dumps(pairs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    runtime = TEMPLATE.read_text(encoding="utf-8")
    dict_js = json.dumps({k: TR[k] for k in nodes}, ensure_ascii=False, indent=0)
    runtime = re.sub(r"var DICT = \{[\s\S]*?\n\};", "var DICT = " + dict_js + ";", runtime, count=1)
    runtime = re.sub(r'var TITLE_EN = ".*?";', "var TITLE_EN = " + json.dumps(TITLE_EN, ensure_ascii=False) + ";", runtime, count=1)
    runtime = re.sub(r"var META_EN = \{.*?\};", "var META_EN = " + json.dumps(META_EN, ensure_ascii=False) + ";", runtime, count=1)
    (ROOT / "i18n.js").write_text(runtime, encoding="utf-8")
    print("wrote data/i18n-pairs.json and i18n.js")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
