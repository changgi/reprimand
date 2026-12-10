import { describe, it, expect } from "vitest";
import {
  analyze, parseNum, parseMoney, parseDate, breachKind, limitationYears, addYears,
  actionKind, isHeavy, classifyRow, parseTable, rowVerdict, toCsv,
} from "../assets/reprimand.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

describe("값 해석", () => {
  it("숫자와 금액", () => {
    expect(parseNum("5")).toBe(5);
    expect(parseNum("위원 5명")).toBe(5);
    expect(parseMoney("2,000,000")).toBe(2000000);
    expect(parseMoney("1,500만")).toBe(15000000);
    expect(parseMoney("3억")).toBe(300000000);
    expect(parseMoney("")).toBeNull();
  });
  it("날짜", () => {
    expect(parseDate("2026-10-01")).toBe(Date.UTC(2026, 9, 1));
    expect(parseDate("2026.1.2")).toBe(Date.UTC(2026, 0, 2));
    expect(parseDate("2026-13-01")).toBeNull();
  });
});

describe("시효 (법 제83조의2)", () => {
  it("비위유형이 시효를 가른다", () => {
    expect(breachKind("성희롱")).toBe("ten");
    expect(breachKind("성폭력")).toBe("ten");
    expect(breachKind("금품·향응")).toBe("five");
    expect(breachKind("공금 횡령·유용")).toBe("five");
    expect(breachKind("기타")).toBe("three");
    expect(breachKind("", "직무상 비밀 누설")).toBe("three");
  });
  it("시효 연수", () => {
    expect(limitationYears("ten")).toBe(10);
    expect(limitationYears("five")).toBe(5);
    expect(limitationYears("three")).toBe(3);
  });
  it("연 단위 더하기 — 윤년 2월 29일", () => {
    expect(addYears("2024-02-29", 3)).toBe(Date.UTC(2027, 1, 28));
    expect(addYears("2020-05-01", 10)).toBe(Date.UTC(2030, 4, 1));
  });
});

describe("징계 종류 (법 제79조)", () => {
  it("여섯 종류와 중·경징계", () => {
    expect(actionKind("파면")).toBe("dismissal");
    expect(actionKind("해임")).toBe("removal");
    expect(actionKind("강등")).toBe("demotion");
    expect(actionKind("정직")).toBe("suspension");
    expect(actionKind("감봉")).toBe("paycut");
    expect(actionKind("견책")).toBe("reprimand");
    expect(actionKind("경고")).toBeNull();
    expect(isHeavy("dismissal")).toBe(true);
    expect(isHeavy("paycut")).toBe(false);
  });
});

describe("행 판정", () => {
  const row = (o) => ({ i: 1, line: 2, caseNoRaw: "C-1", nameRaw: "홍길동", orgRaw: "감사과", rankRaw: "사무관",
    causeRaw: "지시 불이행", breachRaw: "기타", occurredRaw: "2024-09-01", requestedRaw: "2026-10-01",
    committeeRaw: "보통", membersRaw: "5", presentRaw: "5", votesRaw: "3", noticeRaw: "2026-10-05",
    hearingRaw: "2026-10-10", decidedRaw: "2026-10-20", actionRaw: "견책", notifiedRaw: "2026-10-28",
    explainedRaw: "2026-10-28", appealRaw: "", amountRaw: "", fineRaw: "", evidenceRaw: "조사보고서",
    noteRaw: "", ...o });
  it("맞게 선 행은 clear", () => {
    expect(rowVerdict(row({}))).toBe("clear");
  });
  it("시효가 지나면 limitation", () => {
    const c = classifyRow(row({ occurredRaw: "2022-05-01" }));
    expect(c.expired).toBe(true);
    expect(rowVerdict(row({ occurredRaw: "2022-05-01" }))).toBe("limitation");
  });
  it("위원 4명이면 procedure", () => {
    const c = classifyRow(row({ presentRaw: "4", votesRaw: "3" }));
    expect(c.quorumShort).toBe(true);
    expect(rowVerdict(row({ presentRaw: "4", votesRaw: "3" }))).toBe("procedure");
  });
  it("찬성이 과반수가 아니면 procedure", () => {
    expect(classifyRow(row({ presentRaw: "6", votesRaw: "3" })).voteShort).toBe(true);
  });
  it("출석통지가 3일 전이 아니면 procedure", () => {
    const c = classifyRow(row({ noticeRaw: "2026-10-08" }));
    expect(c.noticeGap).toBe(2);
    expect(c.noticeLate).toBe(true);
  });
  it("의결 30일 초과", () => {
    const c = classifyRow(row({ decidedRaw: "2026-11-15" }));
    expect(c.decisionOver).toBe(15);
    expect(c.decisionLate).toBe(true);
  });
  it("처분 15일 초과", () => {
    const c = classifyRow(row({ notifiedRaw: "2026-11-20" }));
    expect(c.dispositionOver).toBe(16);
    expect(c.dispositionLate).toBe(true);
  });
  it("부가금 5배 초과", () => {
    const c = classifyRow(row({ breachRaw: "금품·향응", amountRaw: "2000000", fineRaw: "15000000" }));
    expect(c.fineCap).toBe(10000000);
    expect(c.fineOver).toBe(true);
  });
  it("부가금 대상인데 없으면 fineMissing", () => {
    expect(classifyRow(row({ breachRaw: "공금 횡령·유용", amountRaw: "1000000" })).fineMissing).toBe(true);
  });
  it("소청 30일 초과", () => {
    const c = classifyRow(row({ appealRaw: "2026-12-01" }));
    expect(c.appealDays).toBe(34);
    expect(c.appealLate).toBe(true);
  });
});

describe("표본 대장", () => {
  it("어긋난 표본은 83.8 B, 게이트 닫힘", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBeCloseTo(83.8, 1);
    expect(r.grade).toBe("B");
    expect(r.band).toBe("blocked");
    expect(r.stats.expired).toBe(1);
    expect(r.stats.quorumFail).toBe(1);
    expect(r.stats.fineOver).toBe(1);
  });
  it("맞게 선 표본은 100.0 A+", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.band).toBe("ready");
  });
  it("영문판도 같은 수치", () => {
    const ko = analyze(SAMPLE_BAD_KO);
    const en = analyze(SAMPLE_BAD_EN);
    expect(en.score).toBe(ko.score);
    expect(en.findings.map((f) => f.code).sort()).toEqual(ko.findings.map((f) => f.code).sort());
    expect(analyze(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("머리글이 없으면 header 오류", () => {
    expect(analyze("1,2,3\n4,5,6").error).toBe("header");
    expect(analyze("").error).toBe("empty");
  });
});

describe("내보내기", () => {
  it("CSV는 판정과 행 점수를 붙인다", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    const csv = toCsv(r, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0]).toContain("사건번호");
    expect(lines[0]).toContain("판정");
    expect(lines[1].endsWith(",정상,100.0")).toBe(true);
  });
  it("영문 CSV 머리글", () => {
    const csv = toCsv(analyze(SAMPLE_CLEAN_EN), "en");
    expect(csv.split("\n")[0]).toContain("Case no");
    expect(csv.split("\n")[1]).toContain("clear");
  });
});

describe("표 파싱", () => {
  it("탭과 쉼표를 모두 받는다", () => {
    const t = parseTable("사건번호\t대상자\t소속\nC-1\t홍길동\t감사과");
    expect(t.ok).toBe(true);
    expect(t.rows[0].nameRaw).toBe("홍길동");
  });
});
