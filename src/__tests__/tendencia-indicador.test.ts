import { describe, expect, it } from "vitest";
import { tendencia, type Medicao } from "@/lib/indicadores";

const medicao = (periodo: string, valor: number) => ({ indicador_id: "i1", periodo, valor }) as Medicao;

describe("tendencia", () => {
  it("subir é melhorar quando a meta é mínima, e piorar quando é máxima", () => {
    const medicoes = [medicao("2026-10-01", 80), medicao("2026-11-01", 90)];
    expect(tendencia({ id: "i1", sentido: "maior" }, medicoes)).toBe("melhorou");
    expect(tendencia({ id: "i1", sentido: "menor" }, medicoes)).toBe("piorou");
  });

  it("usa os dois resultados mais recentes, em qualquer ordem de chegada", () => {
    const medicoes = [medicao("2026-11-01", 5), medicao("2026-09-01", 1), medicao("2026-10-01", 9)];
    expect(tendencia({ id: "i1", sentido: "menor" }, medicoes)).toBe("melhorou");
  });

  it("igual ou com menos de dois resultados", () => {
    expect(tendencia({ id: "i1", sentido: "maior" }, [medicao("2026-10-01", 3), medicao("2026-11-01", 3)])).toBe("igual");
    expect(tendencia({ id: "i1", sentido: "maior" }, [medicao("2026-11-01", 3)])).toBeNull();
  });
});
