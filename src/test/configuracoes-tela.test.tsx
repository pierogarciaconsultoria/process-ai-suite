import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Configuracoes from "@/pages/Configuracoes";

const mocks = vi.hoisted(() => ({ consultor: false as boolean | null, gerencia: false, superAdmin: false }));

vi.mock("@/lib/perfil", () => ({ useEhConsultor: () => mocks.consultor, usePodeGerenciar: () => mocks.gerencia }));
vi.mock("@/hooks/useAdminDaPlataforma", () => ({ useAdminDaPlataforma: () => ({ admin: mocks.superAdmin, carregando: false }) }));
vi.mock("@/hooks/useMinhasContas", () => ({ useMinhasContas: () => [] }));

function abrir() {
  render(<MemoryRouter><Configuracoes /></MemoryRouter>);
}

describe("Configurações", () => {
  beforeEach(() => {
    mocks.consultor = false;
    mocks.gerencia = false;
    mocks.superAdmin = false;
  });

  it("a Equipe vê só perfil e ajuda", () => {
    abrir();
    expect(screen.getByText("Perfil e senha")).toBeInTheDocument();
    expect(screen.getByText("Ajuda e chamados")).toBeInTheDocument();
    expect(screen.queryByText("Usuários e acessos")).not.toBeInTheDocument();
    expect(screen.queryByText("Normas e requisitos")).not.toBeInTheDocument();
    expect(screen.queryByText("Plataforma")).not.toBeInTheDocument();
  });

  it("o Gestor cuida da empresa atual, sem os itens da plataforma", () => {
    mocks.gerencia = true;
    abrir();
    expect(screen.getByText("Empresa atual")).toBeInTheDocument();
    expect(screen.getByText("Usuários e acessos")).toBeInTheDocument();
    expect(screen.getByText("Setores, cargos e pessoas")).toBeInTheDocument();
    expect(screen.queryByText("Contas")).not.toBeInTheDocument();
  });

  it("Minhas empresas saiu das configurações e foi para o menu", () => {
    mocks.consultor = true;
    abrir();
    expect(screen.queryByText("Minhas empresas")).not.toBeInTheDocument();
  });
});
