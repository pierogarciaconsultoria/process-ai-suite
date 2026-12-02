import type { ReactNode } from "react";
import { Building2, FileText, Landmark, LifeBuoy, MessageSquare, Network, ShieldCheck, Sparkles, User, Users, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { useAdminDaPlataforma } from "@/hooks/useAdminDaPlataforma";
import { useMinhasContas } from "@/hooks/useMinhasContas";
import { lerNomeDaEmpresaAtiva, useEmpresaAtiva } from "@/lib/empresa-ativa";
import { useEhConsultor, usePodeGerenciar } from "@/lib/perfil";

function Cartao({ icone: Icone, titulo, texto, para }: { icone: LucideIcon; titulo: string; texto: string; para: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(para)}
      className="flex items-start gap-3 rounded-lg border bg-card p-4 text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
        <Icone className="h-4 w-4 text-secondary-foreground" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-foreground">{titulo}</span>
        <span className="block text-sm text-muted-foreground">{texto}</span>
      </span>
    </button>
  );
}

function Grupo({ titulo, extra, children, destaque = false }: { titulo: string; extra?: ReactNode; children: ReactNode; destaque?: boolean }) {
  return (
    <section className={destaque ? "space-y-3 rounded-xl border border-dashed bg-muted/40 p-4" : "space-y-3"}>
      <h2 className="flex flex-wrap items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {titulo} {extra}
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

// Cada perfil vê só o que pode usar: a Equipe fica com perfil e ajuda; Consultor e Gestor cuidam da
// empresa; o administrador da conta vê a conta; o super admin vê também a plataforma.
const Configuracoes = () => {
  const { admin: superAdmin } = useAdminDaPlataforma();
  const contaAdministrada = useMinhasContas().find((conta) => conta.papel === "admin");
  const consultor = useEhConsultor();
  const empresaId = useEmpresaAtiva();
  const podeGerenciar = usePodeGerenciar(empresaId);
  const cuidaDaEmpresa = podeGerenciar || consultor === true || superAdmin;
  const nomeDaEmpresa = lerNomeDaEmpresaAtiva();

  return (
    <div className="max-w-6xl space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground">Dados da empresa, acessos e preferências.</p>
      </div>

      {cuidaDaEmpresa && (
        <Grupo titulo="Empresa atual" extra={nomeDaEmpresa && <Badge variant="secondary" className="normal-case tracking-normal">{nomeDaEmpresa}</Badge>}>
          <Cartao icone={Building2} titulo="Empresas" para="/configuracoes/empresas" texto="Dados, logo e cadastro das empresas" />
          <Cartao icone={Network} titulo="Setores, cargos e pessoas" para="/configuracoes/estrutura" texto="Estrutura usada nos procedimentos e na distribuição" />
          <Cartao icone={Users} titulo="Usuários e acessos" para="/configuracoes/usuarios" texto="Quem entra no sistema e com qual perfil" />
          <Cartao icone={ShieldCheck} titulo="Normas e requisitos" para="/configuracoes/normas" texto="ISO, contratos e leis que o Peter considera" />
        </Grupo>
      )}

      {contaAdministrada && (
        <Grupo titulo="Minha conta">
          <Cartao icone={Landmark} titulo="Conta e assinatura" para="/configuracoes/conta" texto={`${contaAdministrada.nome}: pessoas, papéis e convites`} />
        </Grupo>
      )}

      <Grupo titulo="Você">
        <Cartao icone={User} titulo="Perfil e senha" para="/configuracoes/perfil" texto="Seu nome e a senha de acesso" />
        <Cartao icone={LifeBuoy} titulo="Ajuda e chamados" para="/configuracoes/chamados" texto="Abra e acompanhe pedidos de suporte" />
      </Grupo>

      {superAdmin && (
        <Grupo titulo="Plataforma" extra={<Badge variant="outline" className="normal-case tracking-normal">Só super admin</Badge>} destaque>
          <Cartao icone={Landmark} titulo="Contas" para="/configuracoes/contas" texto="Consultorias e empresas: plano, situação e limites" />
          <Cartao icone={MessageSquare} titulo="Roteiro da entrevista" para="/configuracoes/roteiro-entrevista" texto="Perguntas e etapas da entrevista do Peter" />
          <Cartao icone={Sparkles} titulo="Personalidade do Peter" para="/configuracoes/skin-ia" texto="Nome, tom e estilo do assistente" />
          <Cartao icone={FileText} titulo="Padrão de documentação" para="/configuracoes/documentacao-processo" texto="Estrutura, manual de escrita e exemplo dos procedimentos" />
        </Grupo>
      )}
    </div>
  );
};

export default Configuracoes;
