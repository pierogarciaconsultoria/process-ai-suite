import { describe, expect, it } from "vitest";
import { proximoCodigo } from "@/data/documentation-config";

describe("proximoCodigo", () => {
  it("segue a numeração da sigla, sem misturar PR com IT", () => {
    expect(proximoCodigo("PR", ["PR-001", "IT-007", "PR-003"])).toBe("PR-004");
    expect(proximoCodigo("IT", ["PR-001", "IT-007"])).toBe("IT-008");
  });

  it("começa em 001 e ignora códigos fora do padrão", () => {
    expect(proximoCodigo("PR", [])).toBe("PR-001");
    expect(proximoCodigo("PR", ["PR-ABC", "XPR-009"])).toBe("PR-001");
  });
});
