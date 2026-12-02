import { LinksLegais } from "@/components/LinksLegais";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Building2,
  Check,
  ClipboardList,
  FileText,
  Gauge,
  Mail,
  MessageCircle,
  MessageSquare,
  Mic,
  Network,
  SearchCheck,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Venda por demonstração: os botões abrem o WhatsApp comercial com a mensagem pronta.
const WHATSAPP = `https://wa.me/5548999115698?text=${encodeURIComponent("Olá! Quero conhecer o Peter e agendar uma demonstração.")}`;
const EMAIL = "contato@pierogarcia.com.br";
const EMAIL_LINK = `mailto:${EMAIL}?subject=${encodeURIComponent("Demonstração do Peter")}`;

const PASSOS = [
  {
    icone: MessageSquare,
    titulo: "Conte como o processo funciona",
    texto: "O Peter entrevista quem faz o processo, uma pergunta por vez, por texto ou por voz. Se já existe um documento ou um diagrama, ele aproveita o que está escrito.",
  },
  {
    icone: SearchCheck,
    titulo: "Receba o diagnóstico e o plano",
    texto: "Causas pelos 5 porquês, riscos com nota, desperdícios e maturidade. O plano de melhoria sai em 5W2H, com o cargo responsável e o prazo de cada ação.",
  },
  {
    icone: Workflow,
    titulo: "Revise o mapa e o procedimento",
    texto: "O mapa BPMN do processo atual e do melhorado fica num editor dentro da plataforma. O procedimento (PR ou IT) sai escrito no padrão da empresa.",
  },
  {
    icone: Gauge,
    titulo: "Acompanhe o resultado",
    texto: "As ações vão para o Plano de Ação e os indicadores para um painel com meta e evolução mês a mês. Resultado fora da meta vira ação.",
  },
];

const RECURSOS = [
  {
    icone: Mic,
    titulo: "Entrevista guiada, por texto ou voz",
    texto: "Seis etapas em linguagem simples. Quem conhece o processo só precisa contar como ele funciona, sem saber BPMN.",
  },
  {
    icone: ShieldCheck,
    titulo: "Normas e requisitos da empresa",
    texto: "Cadastre a ISO 9001, contratos de clientes ou a legislação que se aplica. O Peter considera os trechos relevantes no diagnóstico e nos documentos.",
  },
  {
    icone: Workflow,
    titulo: "Mapa BPMN AS IS e TO BE",
    texto: "Os dois mapas ficam editáveis, arrastando e soltando, e podem ser exportados em .bpmn para o bpmn.io ou o Camunda.",
  },
  {
    icone: FileText,
    titulo: "Procedimentos com controle de documento",
    texto: "PR e IT com código sequencial, revisão, aprovação e cabeçalho do documento controlado, prontos para PDF e Word.",
  },
  {
    icone: BookOpenCheck,
    titulo: "Distribuição com leitura confirmada",
    texto: "Distribua por setor ou cargo. Cada pessoa recebe um link, lê o procedimento e confirma, sem precisar de login. A confirmação fica registrada como evidência.",
  },
  {
    icone: ClipboardList,
    titulo: "Plano de Ação e indicadores",
    texto: "Ações com responsável, prazo e alerta de atraso. Indicadores com meta, painel e tendência, ligados ao processo de origem.",
  },
];

const PUBLICOS = [
  {
    icone: Briefcase,
    titulo: "Para consultorias",
    itens: [
      "Atenda várias empresas clientes numa conta só, com os dados de cada uma separados.",
      "Faça a entrevista com o cliente e entregue diagnóstico, mapa e procedimento no mesmo dia.",
      "Padronize a entrega da consultoria, com a logo de cada cliente no cabeçalho dos documentos.",
    ],
  },
  {
    icone: Building2,
    titulo: "Para empresas",
    itens: [
      "Mapeie os processos com o próprio time, sem depender de especialista para cada um.",
      "Mantenha procedimentos, ações e indicadores num lugar só, prontos para a auditoria.",
      "Defina quem é Gestor e quem é Equipe: cada perfil vê e faz o que precisa.",
    ],
  },
];

const GARANTIAS = [
  "O Peter não inventa: o que não foi informado aparece como [a definir].",
  "Qualquer parte do diagnóstico, do mapa ou do procedimento pode ser corrigida em poucos cliques.",
  "Os dados de cada empresa ficam separados das demais e podem ser exportados a qualquer momento.",
  "O resultado segue a linguagem da gestão por processos e da ISO 9001.",
];

const PERGUNTAS = [
  {
    pergunta: "Preciso saber BPMN ou gestão de processos?",
    resposta: "Não. O Peter faz as perguntas e estrutura as respostas. O mapa BPMN, o SIPOC e o plano 5W2H saem prontos para revisão.",
  },
  {
    pergunta: "A inteligência artificial pode inventar informações?",
    resposta: "O Peter só usa o que foi dito na entrevista, os documentos anexados e as normas cadastradas. O que faltar aparece marcado como [a definir], e suposições aparecem marcadas como hipótese.",
  },
  {
    pergunta: "Onde ficam os dados da minha empresa?",
    resposta: "Num banco de dados com acesso separado por empresa. O texto e o áudio da entrevista são processados pela OpenAI para gerar as análises; o áudio não fica guardado.",
  },
  {
    pergunta: "Quanto custa?",
    resposta: "O valor depende do número de empresas e de usuários. Agende uma demonstração e montamos a proposta para o seu caso.",
  },
];

function BotoesDeContato({ claro = false }: { claro?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button size="lg" variant={claro ? "secondary" : "default"} asChild>
        <a href={WHATSAPP} target="_blank" rel="noreferrer">
          <MessageCircle className="mr-2 h-4 w-4" aria-hidden /> Agendar demonstração
        </a>
      </Button>
      <Button size="lg" variant="outline" className={claro ? "border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" : ""} asChild>
        <a href={EMAIL_LINK}>
          <Mail className="mr-2 h-4 w-4" aria-hidden /> Falar por e-mail
        </a>
      </Button>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary">
              <Network className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-foreground">Peter</h1>
              <p className="text-xs text-muted-foreground">by Piero Garcia</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/login")}>Entrar</Button>
            <Button className="hidden sm:inline-flex" asChild>
              <a href={WHATSAPP} target="_blank" rel="noreferrer">Agendar demonstração</a>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <div className="max-w-3xl space-y-6">
            <Badge variant="secondary" className="w-fit">Gestão de processos com IA · ISO 9001</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Converse com o Peter e tenha o mapeamento, os indicadores e a documentação do seu processo.
            </h2>
            <p className="text-lg text-muted-foreground">
              O Peter entrevista quem faz o processo, encontra as causas dos problemas, desenha o mapa e escreve o
              procedimento. Depois, acompanha as ações e os indicadores até o resultado aparecer.
            </p>
            <BotoesDeContato />
            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
              {["Entrevista por texto ou voz", "Mapa BPMN editável", "Procedimento com leitura confirmada"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" aria-hidden /> {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-y bg-card/50">
          <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
            <div className="max-w-2xl space-y-2">
              <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Como funciona</h3>
              <p className="text-muted-foreground">Um ciclo completo de melhoria, do levantamento ao acompanhamento.</p>
            </div>
            <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {PASSOS.map((passo, indice) => (
                <li key={passo.titulo}>
                  <Card className="h-full">
                    <CardHeader className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                          {indice + 1}
                        </span>
                        <passo.icone className="h-5 w-5 text-primary" aria-hidden />
                      </div>
                      <CardTitle className="text-lg">{passo.titulo}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm leading-6 text-muted-foreground">{passo.texto}</CardContent>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-2xl space-y-2">
            <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">O que vem no Peter</h3>
            <p className="text-muted-foreground">Tudo o que a gestão por processos pede, sem planilhas espalhadas.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RECURSOS.map((recurso) => (
              <Card key={recurso.titulo} className="h-full">
                <CardHeader className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                    <recurso.icone className="h-5 w-5 text-secondary-foreground" aria-hidden />
                  </div>
                  <CardTitle className="text-base">{recurso.titulo}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-6 text-muted-foreground">{recurso.texto}</CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="border-y bg-card/50">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-2">
            {PUBLICOS.map((publico) => (
              <Card key={publico.titulo} className="h-full">
                <CardHeader className="flex-row items-center gap-3 space-y-0">
                  <publico.icone className="h-6 w-6 text-primary" aria-hidden />
                  <CardTitle className="text-xl">{publico.titulo}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {publico.itens.map((item) => (
                      <li key={item} className="flex gap-3 text-sm leading-6">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:items-center">
          <div className="space-y-3">
            <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Simples para quem conta, sério para quem usa</h3>
            <p className="text-muted-foreground">
              Quem conhece o processo só precisa contar como ele funciona. Quem gere recebe um resultado que dá para
              apresentar à diretoria e mostrar ao auditor.
            </p>
          </div>
          <ul className="space-y-3">
            {GARANTIAS.map((garantia) => (
              <li key={garantia} className="flex gap-3 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span>{garantia}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t bg-card/50">
          <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
            <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Perguntas frequentes</h3>
            <Accordion type="single" collapsible className="w-full">
              {PERGUNTAS.map((item) => (
                <AccordionItem key={item.pergunta} value={item.pergunta}>
                  <AccordionTrigger className="text-left">{item.pergunta}</AccordionTrigger>
                  <AccordionContent className="leading-6 text-muted-foreground">{item.resposta}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-bold sm:text-2xl">Veja o Peter mapeando um processo seu</h3>
              <p className="text-sm opacity-90">Numa conversa rápida, mostramos a entrevista, o diagnóstico e o procedimento com um processo da sua empresa.</p>
            </div>
            <BotoesDeContato claro />
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} Peter · Piero Garcia Consultoria</span>
          <LinksLegais />
          <a href={EMAIL_LINK} className="inline-flex items-center gap-2 hover:text-foreground hover:underline">
            <Mail className="h-4 w-4" aria-hidden /> {EMAIL}
          </a>
        </div>
      </footer>
    </div>
  );
}
