import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Download, Eye, FilePlus2, FileText, GitBranch, Link as LinkIcon, MoreHorizontal, RotateCcw, Send, ShieldCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Json, Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { resolveAccessibleCompanyId } from "@/lib/active-company";
import { mapProcessRowToListItem, type ProcessoRow } from "@/lib/processos";
import { DOCUMENTACAO_BLOQUEADA, podeGerarDocumentacao } from "@/lib/ciclo-processo";
import { mensagemDoErro } from "../../supabase/functions/_shared/authorization-core";
import { mensagemDaFuncao } from "@/lib/erro-da-funcao";
import { documentoHtml, markdownParaHtml, tituloDoDocumento, type DadosDoCabecalho } from "@/lib/documento-pdf";
import { logoComoDataUrl } from "@/lib/logo-empresa";
import { EscolherPessoa, usePessoasDaEmpresa } from "@/components/documentos/EscolherPessoa";
import { EscolherDestinatarios, SituacaoDasLeituras, useDistribuicao } from "@/components/documentos/LeiturasDoDocumento";
import { DocumentoDeApoio, type DocumentoDeApoioValor } from "@/components/documentos/DocumentoDeApoio";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  buildMappedProcessPayload,
  formatRevision,
  modeloDoPeter,
  MODELO_DO_PETER,
  proximoCodigo,
  recomendarTipoDocumento,
  PROCEDURE_CATEGORIES,
  type TipoProcedimento,
  type DocumentApprovalEntry,
  type DocumentDistributionEntry,
  type MappedProcessPayload,
  type DocumentPreviewData,
  type DocumentRevisionEntry,
  type GeneratedDocumentRecord,
  type ProcedureCategory,
} from "@/data/documentation-config";

// Acrescenta a causa devolvida pelo Supabase (PostgrestError não é Error) à mensagem da tela.
function comCausa(texto: string, error: unknown): string {
  const causa = mensagemDoErro(error);
  return causa === "Erro desconhecido" ? texto : `${texto} Detalhe: ${causa}`;
}

type CompanyContext = {
  companyId: string | null;
  companyName: string;
  userId: string;
  isAuthenticated: boolean;
};

const DEFAULT_COMPANY_CONTEXT: CompanyContext = {
  companyId: null,
  companyName: "Empresa local",
  userId: "local-user",
  isAuthenticated: false,
};

type SourceMode = "linked_process" | "independent";
type SourceFilter = "all" | SourceMode;
type ApprovalDecision = "submit" | "approve" | "reject";
type IndependentDraft = {
  title: string;
  area: string;
  owner: string;
  procedureCategory: ProcedureCategory;
};

const OPERATIONAL_DOCUMENT_STATUSES = [
  "Rascunho",
  "Em revisão",
  "Em aprovação",
  "Publicado",
  "Obsoleto",
] as const;

const NO_APPROVED_PROCESSES_MESSAGE = "Nenhum processo com diagnóstico confirmado. Conclua a Etapa 5 da entrevista com o Peter antes de vincular.";

type DbGeneratedDocument = Tables<"generated_documents">;

function parseJsonArray<T>(value: Json | null | undefined): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function mapDocumentRow(row: DbGeneratedDocument): GeneratedDocumentRecord {
  const metadata = typeof row.generation_metadata === "object" && row.generation_metadata
    ? row.generation_metadata as Record<string, unknown>
    : {};
  const processName = row.process_name || String(metadata.processName || "");
  const linkedMapRevision = row.linked_map_revision || String(metadata.linkedMapRevision || "");
  const linkedMapApprovedAt = row.linked_map_approved_at || String(metadata.linkedMapApprovedAt || "");
  const revision = row.revision || (row.version?.startsWith("Rev.") ? row.version : "Rev.00");
  const distributionHistory = parseJsonArray<DocumentDistributionEntry>(row.distribution_history);

  return {
    id: row.id,
    code: row.code || "IT-000",
    sourceMode: (row.source_mode === "linked_process" ? "linked_process" : "independent"),
    companyId: row.company_id,
    processId: row.process_id,
    processMappingId: row.process_mapping_id,
    processName,
    processLink: row.process_id ? `/processos/${row.process_id}` : null,
    processStatusAtGeneration: String(metadata.processStatusAtGeneration || ""),
    linkedMapRevision,
    linkedMapApprovedAt,
    mapVersionLabel: row.map_version_label || String(metadata.mapVersionLabel || ""),
    area: row.area || String(metadata.area || ""),
    templateId: row.template_id,
    documentOrigin: row.document_origin as GeneratedDocumentRecord["documentOrigin"],
    documentType: row.document_type as GeneratedDocumentRecord["documentType"],
    procedureCategory: (row.procedure_category as ProcedureCategory) || "Procedimento Operacional",
    documentOwner: row.document_owner || String(metadata.documentOwner || ""),
    title: row.title,
    contentMarkdown: row.content_markdown,
    contentText: row.content_text || row.content_markdown.replace(/[#>*`-]/g, "").trim(),
    summary: String(metadata.summary || ""),
    pointsOfAttention: parseJsonArray<string>(metadata.pointsOfAttention as Json | undefined),
    suggestedRisks: parseJsonArray<string>(metadata.suggestedRisks as Json | undefined),
    suggestedIndicators: parseJsonArray<string>(metadata.suggestedIndicators as Json | undefined),
    generationMetadata: metadata,
    status: row.status as GeneratedDocumentRecord["status"],
    version: row.version,
    revision,
    revisionNumber: row.revision_number,
    approverName: row.approver_name || "",
    approverRole: row.approver_role || "",
    approvedAt: row.approved_at ?? null,
    distributedTo: row.distribution_list?.length > 0
      ? row.distribution_list
      : Array.from(new Set(distributionHistory.map((item) => item.recipient).filter(Boolean))),
    updatedAt: row.updated_at,
    createdBy: row.created_by,
    createdAt: row.created_at,
    descriptionInput: row.description_input || undefined,
    aiModel: row.ai_model || undefined,
    aiPromptUsed: row.ai_prompt_used || undefined,
    revisionHistory: parseJsonArray<DocumentRevisionEntry>(row.review_history),
    approvalHistory: parseJsonArray<DocumentApprovalEntry>(row.approval_history),
    distributionHistory,
  };
}

// Dados do cabeçalho do documento controlado. Data e aprovador só depois de aprovado.
function dadosDoCabecalho(doc: GeneratedDocumentRecord, logo: string | null): DadosDoCabecalho {
  const aprovado = doc.status === "Aprovado" || doc.status === "Publicado";
  return {
    titulo: doc.title,
    codigo: doc.code,
    revisao: doc.revision,
    aprovadoEm: aprovado ? doc.approvedAt ?? null : null,
    elaboradoPor: doc.documentOwner,
    aprovadoPor: aprovado ? doc.approverName : "",
    logo,
  };
}

function parseRevision(label: string) {
  const match = /Rev\.(\d+)/i.exec(label || "");
  return match ? Number(match[1]) : 0;
}

function formatDatePtBr(value: string) {
  if (!value) return "Não informado";
  return new Date(value).toLocaleDateString("pt-BR");
}

function canEditDocument(doc: GeneratedDocumentRecord) {
  return doc.status === "Rascunho" || doc.status === "Em revisão";
}

function originLabel(doc: GeneratedDocumentRecord) {
  return doc.sourceMode === "linked_process"
    ? `🔗 ${doc.processName || "Processo vinculado"}`
    : "📄 Independente";
}

function buildMapVersionLabel(payload: MappedProcessPayload | null) {
  if (!payload) return "";
  const approvedAt = payload.normalized.mapaAprovadoEm;
  const revision = payload.normalized.mapaRevisao || "Rev.00";
  if (!approvedAt) return "Mapa sem aprovação formal registrada";
  return `Mapa aprovado em ${formatDatePtBr(approvedAt)} — ${revision}`;
}

function statusBadgeVariant(status: GeneratedDocumentRecord["status"]): "default" | "secondary" | "outline" | "destructive" {
  if (status === "Publicado" || status === "Aprovado") return "default";
  if (status === "Obsoleto" || status === "Arquivado") return "secondary";
  if (status === "Em revisão" || status === "Em aprovação") return "outline";
  return "secondary";
}

export default function Documentos() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const guidedSelectionHandled = useRef(false);
  const [companyContext, setCompanyContext] = useState<CompanyContext>(DEFAULT_COMPANY_CONTEXT);
  const pessoasDaEmpresa = usePessoasDaEmpresa(companyContext.companyId);
  const [documents, setDocuments] = useState<GeneratedDocumentRecord[]>([]);
  const [processRows, setProcessRows] = useState<ProcessoRow[]>([]);
  // PR ou IT: começa pela recomendação (número de cargos do processo) e pode ser trocado.
  const [tipoDocumento, setTipoDocumento] = useState<TipoProcedimento>("Procedimento");
  const [editandoTexto, setEditandoTexto] = useState(false);
  const [logoDoCliente, setLogoDoCliente] = useState<string | null>(null);
  const [selectedProcessId, setSelectedProcessId] = useState("");
  const [sourceMode, setSourceMode] = useState<SourceMode>("linked_process");
  const [filterProcess, setFilterProcess] = useState("all");
  const [filterArea, setFilterArea] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterApprover, setFilterApprover] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  const [filterOrigin, setFilterOrigin] = useState<SourceFilter>("all");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isNewDocumentOpen, setIsNewDocumentOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPersisting, setIsPersisting] = useState(false);
  const [preview, setPreview] = useState<DocumentPreviewData | null>(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [previewMarkdown, setPreviewMarkdown] = useState("");
  const [independentDraft, setIndependentDraft] = useState<IndependentDraft>({
    title: "",
    area: "",
    owner: "",
    procedureCategory: "Procedimento Operacional",
  });
  const [viewingDoc, setViewingDoc] = useState<GeneratedDocumentRecord | null>(null);
  const [logoDaVisualizacao, setLogoDaVisualizacao] = useState<string | null>(null);
  const [documentoApoio, setDocumentoApoio] = useState<DocumentoDeApoioValor | null>(null);
  const [editingDoc, setEditingDoc] = useState<GeneratedDocumentRecord | null>(null);
  const [reviewingDoc, setReviewingDoc] = useState<GeneratedDocumentRecord | null>(null);
  const [reviewReason, setReviewReason] = useState("");
  const [reviewedBy, setReviewedBy] = useState("");
  const [reviewSourceMode, setReviewSourceMode] = useState<SourceMode>("linked_process");
  const [reviewProcessId, setReviewProcessId] = useState("");
  const [reviewIndependentDraft, setReviewIndependentDraft] = useState<IndependentDraft>({
    title: "",
    area: "",
    owner: "",
    procedureCategory: "Procedimento Operacional",
  });
  const [approvalDoc, setApprovalDoc] = useState<GeneratedDocumentRecord | null>(null);
  const [approvalDecision, setApprovalDecision] = useState<ApprovalDecision>("submit");
  const [approvalName, setApprovalName] = useState("");
  const [approvalRole, setApprovalRole] = useState("");
  const [approvalComment, setApprovalComment] = useState("");
  const [distributionDoc, setDistributionDoc] = useState<GeneratedDocumentRecord | null>(null);
  const [distributionRecipients, setDistributionRecipients] = useState("");
  const distribuicao = useDistribuicao(companyContext.companyId, distributionDoc);
  const semEstrutura = distribuicao.setores.length === 0 && distribuicao.cargos.length === 0;
  const [distributedBy, setDistributedBy] = useState("");

  const refreshDocuments = async (companyId: string | null) => {
    if (!companyId) {
      setDocuments([]);
      return;
    }

    const { data, error } = await supabase
      .from("generated_documents")
      .select("*")
      .eq("company_id", companyId)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    setDocuments((data || []).map(mapDocumentRow));
  };

  const refreshProcesses = async (companyId: string | null) => {
    if (!companyId) {
      setProcessRows([]);
      return;
    }

    const { data, error } = await supabase
      .from("processos")
      .select("*")
      .eq("company_id", companyId)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    setProcessRows(data || []);
  };

  const persistDocumentVersion = async (
    companyId: string,
    userId: string,
    documentId: string,
    versionLabel: string,
    contentMarkdown: string,
    changeSummary: string | null,
  ) => {
    const payload: TablesInsert<"generated_document_versions"> = {
      company_id: companyId,
      document_id: documentId,
      version: versionLabel,
      content_markdown: contentMarkdown,
      content_text: contentMarkdown.replace(/[#>*`-]/g, "").trim(),
      change_summary: changeSummary,
      created_by: userId,
    };

    await supabase.from("generated_document_versions").insert(payload);
  };

  useEffect(() => {
    const loadPage = async () => {
      let nomeDoUsuario = "";
      const nextContext: CompanyContext = {
        companyId: window.localStorage.getItem("process:activeEmpresaId"),
        companyName: window.localStorage.getItem("process:activeEmpresaNome") || "Empresa local",
        userId: "local-user",
        isAuthenticated: false,
      };

      try {
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user?.id) {
          nextContext.userId = userData.user.id;
          nextContext.isAuthenticated = true;
          const nomeDoPerfil = (userData.user.user_metadata as { full_name?: unknown } | undefined)?.full_name;
          // Só o nome do perfil: e-mail não serve como nome do responsável no documento.
          nomeDoUsuario = (typeof nomeDoPerfil === "string" && nomeDoPerfil.trim()) || "";
          const resolvedCompanyId = await resolveAccessibleCompanyId(userData.user.id, nextContext.companyId);
          if (resolvedCompanyId) {
            nextContext.companyId = resolvedCompanyId;
          }
        }
      } catch {
        // fallback local
      }

      setCompanyContext(nextContext);
      void logoComoDataUrl(nextContext.companyId).then(setLogoDoCliente);
      // Nome de quem está logado (do perfil), não o código interno do usuário.
      setReviewedBy(nomeDoUsuario);
      setApprovalName(nomeDoUsuario);
      setDistributedBy(nomeDoUsuario);

      try {
        await Promise.all([
          refreshProcesses(nextContext.companyId),
          refreshDocuments(nextContext.companyId),
        ]);
      } catch {
        setProcessRows([]);
        setDocuments([]);
        toast({
          title: "Falha ao carregar dados",
          description: "Não foi possível carregar processos e documentos da empresa ativa.",
          variant: "destructive",
        });
      } finally {
        setIsLoaded(true);
      }
    };

    void loadPage();
  }, [toast]);

  const availableProcesses = useMemo(
    () => processRows.map(mapProcessRowToListItem),
    [processRows],
  );

  const approvedProcesses = useMemo(
    () => availableProcesses.filter((processo) => podeGerarDocumentacao(processo.status)),
    [availableProcesses],
  );

  useEffect(() => {
    if (!isLoaded || guidedSelectionHandled.current) return;
    const requestedProcessId = searchParams.get("processId");
    if (!requestedProcessId) return;
    guidedSelectionHandled.current = true;
    const requestedProcess = availableProcesses.find((processo) => processo.id === requestedProcessId);
    if (podeGerarDocumentacao(requestedProcess?.status)) {
      setSourceMode("linked_process");
      setSelectedProcessId(requestedProcessId);
      setIsNewDocumentOpen(true);
    } else {
      const obsoleto = requestedProcess?.status === "Obsoleto";
      toast({
        title: !requestedProcess ? "Processo não encontrado" : obsoleto ? "Processo obsoleto" : "Processo ainda sem diagnóstico",
        description: !requestedProcess
          ? "Não foi possível localizar o processo solicitado nesta empresa."
          : obsoleto ? "Processos obsoletos não aceitam nova documentação." : DOCUMENTACAO_BLOQUEADA,
        variant: "destructive",
      });
    }
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("processId");
    nextParams.delete("mode");
    setSearchParams(nextParams, { replace: true });
  }, [availableProcesses, isLoaded, searchParams, setSearchParams, toast]);

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      if (filterProcess !== "all" && doc.processId !== filterProcess) return false;
      if (filterArea !== "all" && doc.area !== filterArea) return false;
      if (filterStatus !== "all" && doc.status !== filterStatus) return false;
      if (filterOrigin !== "all" && doc.sourceMode !== filterOrigin) return false;
      if (filterApprover !== "all" && `${doc.approverName}${doc.approverRole}` !== filterApprover) return false;
      if (filterDate) {
        const createdDate = doc.createdAt.slice(0, 10);
        const updatedDate = doc.updatedAt.slice(0, 10);
        if (createdDate !== filterDate && updatedDate !== filterDate) return false;
      }
      return true;
    });
  }, [documents, filterApprover, filterArea, filterDate, filterOrigin, filterProcess, filterStatus]);

  const uniqueAreas = useMemo(
    () => Array.from(new Set(documents.map((doc) => doc.area).filter(Boolean))).sort(),
    [documents],
  );

  const uniqueApprovers = useMemo(
    () => Array.from(new Set(documents
      .filter((doc) => doc.approverName || doc.approverRole)
      .map((doc) => `${doc.approverName}${doc.approverRole}`))),
    [documents],
  );

  const selectedProcessRow = useMemo(
    () => processRows.find((processo) => processo.id === selectedProcessId) || null,
    [processRows, selectedProcessId],
  );

  const selectedProcess = useMemo(
    () => availableProcesses.find((processo) => processo.id === selectedProcessId) || null,
    [availableProcesses, selectedProcessId],
  );

  const selectedReviewProcessRow = useMemo(
    () => processRows.find((processo) => processo.id === reviewProcessId) || null,
    [processRows, reviewProcessId],
  );

  const selectedReviewProcess = useMemo(
    () => approvedProcesses.find((processo) => processo.id === reviewProcessId) || null,
    [approvedProcesses, reviewProcessId],
  );

  const selectedProcessPayload = useMemo(
    () => buildMappedProcessPayload(selectedProcessRow),
    [selectedProcessRow],
  );

  // Processo mapeado: sugere PR ou IT pelo número de cargos e pré-seleciona o modelo correspondente.
  const recomendacao = useMemo(
    () => (sourceMode === "linked_process" && selectedProcessPayload ? recomendarTipoDocumento(selectedProcessPayload.form.etapas) : null),
    [selectedProcessPayload, sourceMode],
  );
  const tipoRecomendado = recomendacao?.documentType;

  useEffect(() => {
    if (tipoRecomendado === "Procedimento" || tipoRecomendado === "Instrução de Trabalho") setTipoDocumento(tipoRecomendado);
  }, [selectedProcessId, tipoRecomendado]);

  const selectedReviewProcessPayload = useMemo(
    () => buildMappedProcessPayload(selectedReviewProcessRow),
    [selectedReviewProcessRow],
  );

  useEffect(() => {
    if (approvedProcesses.length === 0) {
      if (selectedProcessId) setSelectedProcessId("");
      return;
    }

    const hasCurrentSelection = approvedProcesses.some((processo) => processo.id === selectedProcessId);
    if (!hasCurrentSelection) {
      setSelectedProcessId(approvedProcesses[0].id);
    }
  }, [approvedProcesses, selectedProcessId]);

  useEffect(() => {
    if (!reviewingDoc || reviewSourceMode !== "linked_process") return;

    if (approvedProcesses.length === 0) {
      if (reviewProcessId) setReviewProcessId("");
      return;
    }

    const hasCurrentSelection = approvedProcesses.some((processo) => processo.id === reviewProcessId);
    if (!hasCurrentSelection) {
      setReviewProcessId(approvedProcesses[0].id);
    }
  }, [approvedProcesses, reviewProcessId, reviewingDoc, reviewSourceMode]);

  useEffect(() => {
    if (!selectedProcess) return;
    if (sourceMode === "linked_process") {
      setPreviewTitle((current) => current || `Procedimento - ${selectedProcess.nome}`);
    }
  }, [selectedProcess, sourceMode]);

  // Logo do cliente para a pré-visualização do documento aberto.
  const empresaDoDocumentoAberto = viewingDoc?.companyId ?? null;
  useEffect(() => {
    let ativo = true;
    setLogoDaVisualizacao(null);
    if (!empresaDoDocumentoAberto) return;
    void logoComoDataUrl(empresaDoDocumentoAberto).then((logo) => {
      if (ativo) setLogoDaVisualizacao(logo);
    });
    return () => {
      ativo = false;
    };
  }, [empresaDoDocumentoAberto]);

  // O documento de apoio é do processo escolhido: trocar o processo descarta o anexo.
  useEffect(() => {
    setDocumentoApoio(null);
  }, [selectedProcessId]);

  const newerApprovedRevision = useMemo(() => {
    if (!viewingDoc || viewingDoc.sourceMode !== "linked_process" || !viewingDoc.processId) return null;
    const currentProcess = processRows.find((item) => item.id === viewingDoc.processId);
    if (!currentProcess || !podeGerarDocumentacao(currentProcess.status) || !currentProcess.mapa_revisao) return null;
    if (parseRevision(currentProcess.mapa_revisao) <= parseRevision(viewingDoc.linkedMapRevision)) return null;
    return currentProcess.mapa_revisao;
  }, [processRows, viewingDoc]);

  const getNewerApprovedRevision = (doc: GeneratedDocumentRecord) => {
    if (doc.sourceMode !== "linked_process" || !doc.processId) return null;
    const currentProcess = processRows.find((item) => item.id === doc.processId);
    if (!currentProcess || !podeGerarDocumentacao(currentProcess.status) || !currentProcess.mapa_revisao) return null;
    if (parseRevision(currentProcess.mapa_revisao) <= parseRevision(doc.linkedMapRevision)) return null;
    return currentProcess.mapa_revisao;
  };

  const handleGeneratePreview = async () => {
    if (sourceMode === "linked_process" && approvedProcesses.length === 0) {
      toast({
        title: "Nenhum processo diagnosticado",
        description: NO_APPROVED_PROCESSES_MESSAGE,
        variant: "destructive",
      });
      return;
    }

    if (sourceMode === "linked_process" && !selectedProcessId) {
      toast({
        title: "Processo obrigatório",
        description: "Selecione um processo mapeado para gerar o procedimento vinculado.",
        variant: "destructive",
      });
      return;
    }

    if (sourceMode === "independent") {
      if (!independentDraft.title.trim() || !independentDraft.area.trim() || !independentDraft.owner.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Informe nome do procedimento, área responsável e responsável pelo documento.",
          variant: "destructive",
        });
        return;
      }
    }

    const mappedProcessData = sourceMode === "linked_process" ? selectedProcessPayload : null;
    if (sourceMode === "linked_process" && !mappedProcessData) {
      toast({
        title: "Processo não encontrado",
        description: "Não foi possível carregar os dados do processo selecionado.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      // Um só modelo: o padrão do Peter (a estrutura de PR/IT de processo mapeado vem do servidor).
      const modelo = modeloDoPeter(tipoDocumento);
      const payload = {
        template: modelo,
        sections: sourceMode === "independent" ? modelo.sections : [],
        // O servidor lê o processo do banco (entrevista, mapa, indicadores); basta o process_id.
        manualDescription: sourceMode === "independent"
          ? {
              title: independentDraft.title,
              documentType: tipoDocumento,
              templateId: modelo.id,
              area: independentDraft.area,
              objective: independentDraft.title,
              generalDescription: `${tipoDocumento} independente, sem processo mapeado.`,
              inputs: "",
              outputs: "",
              stakeholders: independentDraft.owner,
              systems: "",
              relatedDocuments: "",
              businessRules: "",
              knownRisks: "",
              existingControls: "",
              desiredIndicators: "",
              additionalNotes: "",
            }
          : null,
        generationConfig: { documentType: tipoDocumento },
        companyContext,
        process_id: sourceMode === "linked_process" ? selectedProcessId : null,
        ...(sourceMode === "linked_process" && documentoApoio ? { documento_apoio: documentoApoio } : {}),
      };
      const { data, error } = await supabase.functions.invoke("ai-generate-document", { body: payload });
      if (error) throw error;

      const nextPreview: DocumentPreviewData = {
        title: data?.title || (sourceMode === "linked_process" && mappedProcessData ? `Procedimento - ${mappedProcessData.process.nome}` : independentDraft.title),
        contentMarkdown: data?.content_markdown || "",
        contentText: data?.content_text || "",
        summary: data?.executive_summary || "Resumo não informado.",
        pointsOfAttention: Array.isArray(data?.attention_points) ? data.attention_points : [],
        suggestedRisks: Array.isArray(data?.suggested_risks) ? data.suggested_risks : [],
        suggestedIndicators: Array.isArray(data?.suggested_indicators) ? data.suggested_indicators : [],
        generationMetadata: data?.generation_metadata || {},
      };

      setPreview(nextPreview);
      // Título: o nome do processo (o código PR/IT vai no cabeçalho ao salvar).
      setPreviewTitle(sourceMode === "linked_process" && mappedProcessData ? mappedProcessData.process.nome : independentDraft.title || nextPreview.title);
      setPreviewMarkdown(nextPreview.contentMarkdown);
      setEditandoTexto(false);
    } catch (error) {
      // Sem prévia "local": um documento montado sem a IA poderia ser salvo como se fosse o procedimento.
      toast({
        title: "Não foi possível gerar o documento",
        description: await mensagemDaFuncao(error, "A geração falhou. Tente de novo em instantes."),
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const fecharNovoDocumento = () => {
    setIsNewDocumentOpen(false);
    setPreview(null);
    setPreviewTitle("");
    setPreviewMarkdown("");
    setEditandoTexto(false);
    setDocumentoApoio(null);
    setSourceMode("linked_process");
  };

  const handleSaveDocument = async () => {
    if (!preview) return;
    if (sourceMode === "linked_process" && approvedProcesses.length === 0) {
      toast({
        title: "Nenhum processo diagnosticado",
        description: NO_APPROVED_PROCESSES_MESSAGE,
        variant: "destructive",
      });
      return;
    }
    if (sourceMode === "linked_process" && !selectedProcessId) return;
    if (!companyContext.companyId || !companyContext.isAuthenticated) {
      toast({
        title: "Empresa não identificada",
        description: "É necessário estar autenticado e com uma empresa ativa para salvar o procedimento.",
        variant: "destructive",
      });
      return;
    }

    const mappedProcessData = sourceMode === "linked_process" ? selectedProcessPayload : null;
    if (sourceMode === "linked_process" && !mappedProcessData) return;

    setIsPersisting(true);
    try {
      const revision = formatRevision(0);
      const modelo = MODELO_DO_PETER[tipoDocumento];
      const categoria: ProcedureCategory = tipoDocumento === "Instrução de Trabalho" ? "Instrução de Trabalho" : "Procedimento Operacional";
      const documentOrigin = sourceMode === "linked_process" ? "mapped_process" : "manual_description";
      const processName = sourceMode === "linked_process" && mappedProcessData ? mappedProcessData.process.nome : "";
      const area = sourceMode === "linked_process" && mappedProcessData ? mappedProcessData.process.area : independentDraft.area;
      const documentOwner = sourceMode === "linked_process" && mappedProcessData ? mappedProcessData.process.responsavel : independentDraft.owner;
      const processStatus = sourceMode === "linked_process" && mappedProcessData ? mappedProcessData.process.status : "";
      const linkedMapRevision = sourceMode === "linked_process" && mappedProcessData ? mappedProcessData.normalized.mapaRevisao || "Rev.00" : "";
      const linkedMapApprovedAt = sourceMode === "linked_process" && mappedProcessData ? mappedProcessData.normalized.mapaAprovadoEm || null : null;
      const mapVersionLabel = sourceMode === "linked_process" ? buildMapVersionLabel(mappedProcessData) : "";
      const title = previewTitle || (sourceMode === "linked_process" && mappedProcessData ? `Procedimento - ${mappedProcessData.process.nome}` : independentDraft.title);

      const insertPayload: TablesInsert<"generated_documents"> = {
        company_id: companyContext.companyId,
        process_id: sourceMode === "linked_process" ? selectedProcessId : null,
        process_mapping_id: null,
        process_name: processName,
        source_mode: sourceMode,
        area,
        document_owner: documentOwner,
        procedure_category: categoria,
        template_id: modelo.id,
        document_origin: documentOrigin,
        document_type: tipoDocumento,
        title,
        description_input: sourceMode === "independent" ? independentDraft.title : null,
        content_text: previewMarkdown.replace(/[#>*`-]/g, "").trim(),
        content_markdown: previewMarkdown,
        status: "Rascunho",
        version: revision,
        revision,
        revision_number: 0,
        approver_name: "",
        approver_role: "",
        distribution_list: [],
        approval_history: [],
        review_history: [],
        distribution_history: [],
        linked_map_revision: linkedMapRevision || null,
        linked_map_approved_at: linkedMapApprovedAt,
        map_version_label: mapVersionLabel || null,
        ai_model: String(preview.generationMetadata.ai_model || "ai-generate-document"),
        ai_prompt_used: modelo.nome,
        generation_metadata: {
          ...preview.generationMetadata,
          summary: preview.summary,
          pointsOfAttention: preview.pointsOfAttention,
          suggestedRisks: preview.suggestedRisks,
          suggestedIndicators: preview.suggestedIndicators,
          templateName: modelo.nome,
          processStatusAtGeneration: processStatus,
          processName,
          area,
          documentOwner,
          procedureCategory: categoria,
          linkedMapRevision,
          linkedMapApprovedAt,
          mapVersionLabel,
        } as Json,
        created_by: companyContext.userId,
      };

      const { data: insertedDocument, error: insertError } = await supabase
        .from("generated_documents")
        .insert(insertPayload)
        .select("*")
        .single();

      if (insertError || !insertedDocument) throw insertError || new Error("Falha ao criar documento.");

      await persistDocumentVersion(
        companyContext.companyId,
        companyContext.userId,
        insertedDocument.id,
        revision,
        previewMarkdown,
        "Versão inicial do procedimento.",
      );

      await refreshDocuments(companyContext.companyId);

      fecharNovoDocumento();
      setIndependentDraft({
        title: "",
        area: "",
        owner: "",
        procedureCategory: "Procedimento Operacional",
      });
      toast({ title: "Documento criado", description: "O procedimento foi salvo na listagem operacional da empresa." });
    } catch (error) {
      console.error("Falha ao salvar:", error);
      toast({
        title: "Falha ao salvar",
        description: comCausa("Não foi possível salvar o procedimento.", error),
        variant: "destructive",
      });
    } finally {
      setIsPersisting(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingDoc || !companyContext.companyId) return;
    try {
      const updatePayload: TablesUpdate<"generated_documents"> = {
        title: editingDoc.title,
        content_markdown: editingDoc.contentMarkdown,
        content_text: editingDoc.contentMarkdown.replace(/[#>*`-]/g, "").trim(),
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("generated_documents")
        .update(updatePayload)
        .eq("id", editingDoc.id)
        .eq("company_id", companyContext.companyId);

      if (error) throw error;

      await refreshDocuments(companyContext.companyId);
      setEditingDoc(null);
      toast({ title: "Documento atualizado", description: "As alterações foram salvas na versão atual." });
    } catch (error) {
      console.error("Falha ao editar:", error);
      toast({
        title: "Falha ao editar",
        description: comCausa("Não foi possível atualizar o documento selecionado.", error),
        variant: "destructive",
      });
    }
  };

  const handleReview = async () => {
    if (!reviewingDoc || !reviewReason.trim() || !companyContext.companyId) {
      toast({
        title: "Motivo obrigatório",
        description: "Informe o motivo da revisão para criar a nova versão.",
        variant: "destructive",
      });
      return;
    }

    if (reviewSourceMode === "linked_process" && approvedProcesses.length === 0) {
      toast({
        title: "Nenhum processo diagnosticado",
        description: NO_APPROVED_PROCESSES_MESSAGE,
        variant: "destructive",
      });
      return;
    }

    if (reviewSourceMode === "linked_process" && !reviewProcessId) {
      toast({
        title: "Processo obrigatório",
        description: "Selecione o processo a ser vinculado nesta revisão.",
        variant: "destructive",
      });
      return;
    }

    if (reviewSourceMode === "independent" && (!reviewIndependentDraft.title.trim() || !reviewIndependentDraft.area.trim() || !reviewIndependentDraft.owner.trim())) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha nome, área e responsável do procedimento independente.",
        variant: "destructive",
      });
      return;
    }

    const reviewPayload = reviewSourceMode === "linked_process" ? selectedReviewProcessPayload : null;
    const now = new Date().toISOString();
    const reviewedByName = reviewedBy || companyContext.userId;
    const reviewEntry: DocumentRevisionEntry = {
      revision: reviewingDoc.revision,
      revisedBy: reviewedByName,
      revisedAt: now,
      reason: reviewReason,
      previousStatus: reviewingDoc.status,
    };

    try {
      const nextRevisionNumber = reviewingDoc.revisionNumber + 1;
      const nextRevision = formatRevision(nextRevisionNumber);
      const processName = reviewSourceMode === "linked_process" && reviewPayload ? reviewPayload.process.nome : "";
      const area = reviewSourceMode === "linked_process" && reviewPayload ? reviewPayload.process.area : reviewIndependentDraft.area;
      const documentOwner = reviewSourceMode === "linked_process" && reviewPayload ? reviewPayload.process.responsavel : reviewIndependentDraft.owner;
      const linkedMapRevision = reviewSourceMode === "linked_process" && reviewPayload ? reviewPayload.normalized.mapaRevisao || "Rev.00" : "";
      const linkedMapApprovedAt = reviewSourceMode === "linked_process" && reviewPayload ? reviewPayload.normalized.mapaAprovadoEm || null : null;
      const mapVersionLabel = reviewSourceMode === "linked_process" ? buildMapVersionLabel(reviewPayload) : "";

      const obsoletePayload: TablesUpdate<"generated_documents"> = {
        status: "Obsoleto",
        updated_at: now,
      };
      const { error: obsoleteError } = await supabase
        .from("generated_documents")
        .update(obsoletePayload)
        .eq("id", reviewingDoc.id)
        .eq("company_id", companyContext.companyId);

      if (obsoleteError) throw obsoleteError;

      const newDocumentPayload: TablesInsert<"generated_documents"> = {
        company_id: companyContext.companyId,
        code: reviewingDoc.code,
        process_id: reviewSourceMode === "linked_process" ? reviewProcessId : null,
        process_mapping_id: null,
        process_name: processName,
        source_mode: reviewSourceMode,
        area,
        document_owner: documentOwner,
        procedure_category: reviewSourceMode === "linked_process" ? "Procedimento Operacional" : reviewIndependentDraft.procedureCategory,
        template_id: reviewingDoc.templateId,
        document_origin: reviewSourceMode === "linked_process" ? "mapped_process" : "manual_description",
        document_type: reviewingDoc.documentType,
        title: reviewSourceMode === "linked_process" && reviewPayload ? `Procedimento - ${reviewPayload.process.nome}` : reviewIndependentDraft.title,
        description_input: reviewSourceMode === "independent" ? reviewIndependentDraft.title : reviewingDoc.descriptionInput ?? null,
        content_text: reviewingDoc.contentMarkdown.replace(/[#>*`-]/g, "").trim(),
        content_markdown: reviewingDoc.contentMarkdown,
        status: "Em revisão",
        version: nextRevision,
        revision: nextRevision,
        revision_number: nextRevisionNumber,
        approver_name: "",
        approver_role: "",
        distribution_list: [],
        approval_history: [],
        review_history: [reviewEntry] as unknown as Json,
        distribution_history: [],
        linked_map_revision: linkedMapRevision || null,
        linked_map_approved_at: linkedMapApprovedAt,
        map_version_label: mapVersionLabel || null,
        ai_model: reviewingDoc.aiModel ?? null,
        ai_prompt_used: reviewingDoc.aiPromptUsed ?? null,
        generation_metadata: {
          ...reviewingDoc.generationMetadata,
          processName,
          area,
          documentOwner,
          linkedMapRevision,
          linkedMapApprovedAt,
          mapVersionLabel,
        } as Json,
        created_by: companyContext.userId,
      };

      const { data: insertedReview, error: insertError } = await supabase
        .from("generated_documents")
        .insert(newDocumentPayload)
        .select("*")
        .single();

      if (insertError || !insertedReview) throw insertError || new Error("Falha ao criar revisão.");

      await persistDocumentVersion(
        companyContext.companyId,
        companyContext.userId,
        insertedReview.id,
        nextRevision,
        reviewingDoc.contentMarkdown,
        reviewReason,
      );

      await refreshDocuments(companyContext.companyId);

      setReviewingDoc(null);
      setReviewReason("");
      setReviewProcessId("");
      toast({ title: "Nova revisão criada", description: "A revisão anterior foi marcada como obsoleta e o fluxo de aprovação foi reiniciado." });
    } catch (error) {
      console.error("Falha ao revisar:", error);
      toast({
        title: "Falha ao revisar",
        description: comCausa("Não foi possível criar a nova revisão do procedimento.", error),
        variant: "destructive",
      });
    }
  };

  const handleApproval = async () => {
    const cargoDoAprovador = pessoasDaEmpresa.find((pessoa) => pessoa.nome === approvalName)?.cargo || approvalRole;
    if (!approvalDoc || !approvalName.trim() || !companyContext.companyId) {
      toast({
        title: "Responsável obrigatório",
        description: "Informe quem está aprovando, reprovando ou encaminhando o documento.",
        variant: "destructive",
      });
      return;
    }

    try {
      const now = new Date().toISOString();
      const status = approvalDecision === "submit"
        ? "Em aprovação"
        : approvalDecision === "approve"
          ? "Publicado"
          : "Em revisão";

      const nextApprovalHistory = approvalDecision === "submit"
        ? approvalDoc.approvalHistory
        : [
            {
              decision: approvalDecision === "approve" ? "Aprovado" : "Reprovado",
              responsibleName: approvalName,
              responsibleRole: cargoDoAprovador,
              decidedAt: now,
              comment: approvalComment,
            },
            ...approvalDoc.approvalHistory,
          ];

      const updatePayload: TablesUpdate<"generated_documents"> = {
        status,
        approver_name: approvalName,
        approver_role: cargoDoAprovador,
        approval_history: nextApprovalHistory,
        approved_at: approvalDecision === "approve" ? now : null,
        approved_by: approvalDecision === "approve" ? companyContext.userId : null,
        published_at: approvalDecision === "approve" ? now : null,
        updated_at: now,
      };

      const { error } = await supabase
        .from("generated_documents")
        .update(updatePayload)
        .eq("id", approvalDoc.id)
        .eq("company_id", companyContext.companyId);

      if (error) throw error;

      await refreshDocuments(companyContext.companyId);
      setApprovalDoc(null);
      setApprovalComment("");
      toast({
        title: approvalDecision === "approve" ? "Documento publicado" : approvalDecision === "reject" ? "Documento reprovado" : "Documento enviado para aprovação",
        description: "O status operacional foi atualizado com rastreabilidade.",
      });
    } catch (error) {
      console.error("Falha na aprovação:", error);
      toast({
        title: "Falha na aprovação",
        description: comCausa("Não foi possível atualizar o status do documento.", error),
        variant: "destructive",
      });
    }
  };

  const handleDistribution = async () => {
    const recipients = [
      ...distribuicao.rotulos,
      ...distributionRecipients
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean),
    ];
    if (!distributionDoc || recipients.length === 0 || !companyContext.companyId) {
      toast({
        title: "Distribuição obrigatória",
        description: semEstrutura ? "Informe ao menos uma área ou pessoa para registrar a distribuição." : "Escolha ao menos um setor ou cargo.",
        variant: "destructive",
      });
      return;
    }

    try {
      const distributedAt = new Date().toISOString();
      const nextDistributionHistory: DocumentDistributionEntry[] = [
        ...recipients.map((recipient) => ({
          recipient,
          distributedAt,
          distributedBy: distributedBy || companyContext.userId,
          revision: distributionDoc.revision,
          version: distributionDoc.version,
        })),
        ...distributionDoc.distributionHistory,
      ];

      const updatePayload: TablesUpdate<"generated_documents"> = {
        distribution_list: Array.from(new Set([...distributionDoc.distributedTo, ...recipients])),
        distribution_history: nextDistributionHistory as unknown as Json,
        updated_at: distributedAt,
      };

      const { error } = await supabase
        .from("generated_documents")
        .update(updatePayload)
        .eq("id", distributionDoc.id)
        .eq("company_id", companyContext.companyId);

      if (error) throw error;

      const erroLeituras = await distribuicao.criarLeituras();
      if (erroLeituras) throw erroLeituras;

      await refreshDocuments(companyContext.companyId);
      setDistributionRecipients("");
      distribuicao.setSetoresEscolhidos([]);
      distribuicao.setCargosEscolhidos([]);
      toast({
        title: "Distribuição registrada",
        description: semEstrutura ? "Os destinatários ficaram vinculados ao documento com data e responsável." : "Envie o link de leitura a cada pessoa pela lista abaixo.",
      });
    } catch (error) {
      console.error("Falha na distribuição:", error);
      toast({
        title: "Falha na distribuição",
        description: comCausa("Não foi possível registrar a distribuição do documento.", error),
        variant: "destructive",
      });
    }
  };

  const handleExportWord = (doc: GeneratedDocumentRecord) => {
    const html = `
      <html>
        <head><meta charset="utf-8"><title>${doc.code} – ${tituloDoDocumento(doc.title)}</title></head>
        <body>${markdownParaHtml(doc.contentMarkdown)}</body>
      </html>
    `;
    const blob = new Blob([html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${doc.code}-${doc.revision}.doc`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // PDF pelo navegador ("Salvar como PDF" na janela de impressão), no layout do documento controlado.
  const handleExportPdf = async (doc: GeneratedDocumentRecord) => {
    // A janela abre antes de buscar o logo: navegadores bloqueiam janelas abertas depois de uma espera.
    const popup = window.open("", "_blank", "width=960,height=720");
    if (!popup) {
      toast({ title: "Janela bloqueada", description: "Permita janelas pop-up para este site e tente de novo.", variant: "destructive" });
      return;
    }
    popup.document.write("<p style=\"font-family:Arial;padding:24px\">Preparando o documento...</p>");
    const logo = await logoComoDataUrl(doc.companyId);
    popup.document.open();
    popup.document.write(documentoHtml(doc.contentMarkdown, dadosDoCabecalho(doc, logo)));
    popup.document.close();
    const imagens = Array.from(popup.document.images);
    await Promise.all(imagens.map((imagem) => (imagem.complete ? Promise.resolve() : new Promise((resolve) => {
      imagem.onload = resolve;
      imagem.onerror = resolve;
    }))));
    popup.focus();
    popup.print();
  };

  if (!isLoaded) {
    return <div className="p-6">Carregando módulo de documentos...</div>;
  }

  const abrirRevisao = (doc: (typeof filteredDocuments)[number]) => {
    setReviewingDoc(doc);
    setReviewSourceMode(doc.sourceMode);
    setReviewProcessId(
      doc.processId && approvedProcesses.some((processo) => processo.id === doc.processId)
        ? doc.processId
        : approvedProcesses[0]?.id || "",
    );
    setReviewIndependentDraft({
      title: doc.title,
      area: doc.area,
      owner: doc.documentOwner,
      procedureCategory: doc.procedureCategory,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Documentos</h1>
          <p className="max-w-3xl text-muted-foreground">
            Lista operacional dos procedimentos gerados a partir de processos mapeados, com revisão, aprovação, distribuição e exportação.
          </p>
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <Badge variant="outline">Empresa: {companyContext.companyName}</Badge>
          </div>
        </div>
        <Button onClick={() => setIsNewDocumentOpen(true)}>
          <FilePlus2 className="mr-2 h-4 w-4" /> Novo Documento
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Refine a operação por processo, área, status, aprovador e data.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          <div className="space-y-2">
            <Label>Processo</Label>
            <Select value={filterProcess} onValueChange={setFilterProcess}>
              <SelectTrigger><SelectValue placeholder="Todos os processos" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {availableProcesses.map((processo) => (
                  <SelectItem key={processo.id} value={processo.id}>{processo.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Área</Label>
            <Select value={filterArea} onValueChange={setFilterArea}>
              <SelectTrigger><SelectValue placeholder="Todas as áreas" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {uniqueAreas.map((area) => <SelectItem key={area} value={area}>{area}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger><SelectValue placeholder="Todos os status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {OPERATIONAL_DOCUMENT_STATUSES.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Aprovador</Label>
            <Select value={filterApprover} onValueChange={setFilterApprover}>
              <SelectTrigger><SelectValue placeholder="Todos os aprovadores" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {uniqueApprovers.map((value) => {
                  const doc = documents.find((item) => `${item.approverName}${item.approverRole}` === value);
                  const label = [doc?.approverName, doc?.approverRole].filter(Boolean).join(" / ");
                  return <SelectItem key={value} value={value}>{label}</SelectItem>;
                })}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Origem</Label>
            <Select value={filterOrigin} onValueChange={(value) => setFilterOrigin(value as SourceFilter)}>
              <SelectTrigger><SelectValue placeholder="Todas as origens" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="linked_process">Vinculados a processo</SelectItem>
                <SelectItem value="independent">Independentes</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Data</Label>
            <Input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Listagem de Documentos</CardTitle>
          <CardDescription>Procedimentos controlados com código automático, revisão, status e distribuição.</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredDocuments.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-lg font-medium">Nenhum procedimento gerado ainda.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Nenhum procedimento gerado ainda. Acesse um processo mapeado e clique em Gerar Procedimento, ou crie um procedimento independente.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nome do procedimento</TableHead>
                    <TableHead>Processo vinculado</TableHead>
                    <TableHead>Origem</TableHead>
                    <TableHead>Revisão</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aprovador</TableHead>
                    <TableHead>Distribuição</TableHead>
                    <TableHead>Data de criação</TableHead>
                    <TableHead>Última atualização</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((doc) => (
                    <TableRow key={doc.id} className="cursor-pointer" onClick={() => setViewingDoc(doc)}>
                      <TableCell className="font-medium">{doc.code}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div>{doc.title}</div>
                          {getNewerApprovedRevision(doc) ? (
                            <div className="text-xs text-amber-700">
                              ⚠ Processo vinculado com versão mais recente: {getNewerApprovedRevision(doc)}
                            </div>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>{doc.processName ? <Link onClick={(event) => event.stopPropagation()} className="text-primary hover:underline" to={doc.processLink || "#"}>{doc.processName}</Link> : "Independente"}</TableCell>
                      <TableCell>{originLabel(doc)}</TableCell>
                      <TableCell>{doc.revision}</TableCell>
                      <TableCell><Badge variant={statusBadgeVariant(doc.status)}>{doc.status}</Badge></TableCell>
                      <TableCell>{[doc.approverName, doc.approverRole].filter(Boolean).join(" / ") || "-"}</TableCell>
                      <TableCell>{doc.distributedTo.length > 0 ? doc.distributedTo.join(", ") : "-"}</TableCell>
                      <TableCell>{new Date(doc.createdAt).toLocaleDateString("pt-BR")}</TableCell>
                      <TableCell>{new Date(doc.updatedAt).toLocaleDateString("pt-BR")}</TableCell>
                      <TableCell onClick={(event) => event.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          {doc.status === "Publicado" ? (
                            <Button size="sm" variant="outline" onClick={() => setDistributionDoc(doc)}>Distribuir</Button>
                          ) : doc.status !== "Obsoleto" ? (
                            <Button size="sm" variant="outline" onClick={() => setApprovalDoc(doc)}>Aprovar</Button>
                          ) : null}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={`Mais ações de ${doc.title}`}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" onCloseAutoFocus={(event) => event.preventDefault()}>
                              <DropdownMenuItem onSelect={() => setViewingDoc(doc)}><Eye className="mr-2 h-4 w-4" /> Visualizar</DropdownMenuItem>
                              <DropdownMenuItem disabled={!canEditDocument(doc)} onSelect={() => setEditingDoc({ ...doc })}><FileText className="mr-2 h-4 w-4" /> Editar</DropdownMenuItem>
                              <DropdownMenuItem disabled={doc.status === "Obsoleto"} onSelect={() => abrirRevisao(doc)}><RotateCcw className="mr-2 h-4 w-4" /> Nova revisão</DropdownMenuItem>
                              {doc.status === "Publicado" ? (
                                <DropdownMenuItem onSelect={() => setApprovalDoc(doc)}><ShieldCheck className="mr-2 h-4 w-4" /> Aprovar / Reprovar</DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onSelect={() => setDistributionDoc(doc)}><Send className="mr-2 h-4 w-4" /> Distribuir</DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onSelect={() => void handleExportPdf(doc)}><Download className="mr-2 h-4 w-4" /> Exportar PDF</DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => handleExportWord(doc)}><Download className="mr-2 h-4 w-4" /> Exportar Word</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isNewDocumentOpen} onOpenChange={setIsNewDocumentOpen}>
        {/* Dois passos: escolher o processo e gerar; depois revisar a prévia (como sai no PDF) e salvar. */}
        <DialogContent className={`flex max-h-[95dvh] w-[calc(100vw-1rem)] flex-col gap-0 p-0 sm:w-[calc(100vw-2rem)] ${preview ? "max-w-5xl" : "max-w-xl"}`}>
          <DialogHeader className="shrink-0 border-b px-4 py-4 pr-12 text-left sm:px-6">
            <DialogTitle>{preview ? "Revise o procedimento" : "Novo procedimento"}</DialogTitle>
            <DialogDescription>
              {preview
                ? "Confira os pontos marcados e salve como rascunho. Depois ele segue para revisão e aprovação."
                : "O Peter escreve a partir da entrevista e do mapa do processo."}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
            {preview ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="titulo-procedimento">Título</Label>
                  <Input id="titulo-procedimento" value={previewTitle} onChange={(e) => setPreviewTitle(e.target.value)} />
                </div>
                {preview.pointsOfAttention.length > 0 && (
                  <details className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
                    <summary className="cursor-pointer font-medium text-amber-900 dark:text-amber-200">
                      <AlertTriangle className="mr-1 inline h-4 w-4" /> {preview.pointsOfAttention.length} {preview.pointsOfAttention.length === 1 ? "ponto para revisar" : "pontos para revisar"}
                    </summary>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-900 dark:text-amber-100">
                      {preview.pointsOfAttention.map((ponto, indice) => <li key={indice}>{ponto}</li>)}
                    </ul>
                  </details>
                )}
                {editandoTexto ? (
                  <Textarea
                    aria-label="Texto do procedimento"
                    wrap="off"
                    className="min-h-[55vh] overflow-x-auto whitespace-pre font-mono text-xs"
                    value={previewMarkdown}
                    onChange={(e) => setPreviewMarkdown(e.target.value)}
                  />
                ) : (
                  <iframe
                    title="Prévia do procedimento"
                    sandbox=""
                    className="h-[55vh] w-full rounded-md border bg-white"
                    srcDoc={documentoHtml(previewMarkdown, {
                      titulo: previewTitle,
                      codigo: proximoCodigo(MODELO_DO_PETER[tipoDocumento].sigla, documents.map((doc) => doc.code)),
                      revisao: "00",
                      aprovadoEm: null,
                      elaboradoPor: sourceMode === "linked_process" ? selectedProcess?.responsavel ?? "" : independentDraft.owner,
                      aprovadoPor: "",
                      logo: logoDoCliente,
                    })}
                  />
                )}
              </>
            ) : (
              <>
                {sourceMode === "linked_process" ? (
                  approvedProcesses.length === 0 ? (
                    <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">{NO_APPROVED_PROCESSES_MESSAGE}</div>
                  ) : (
                    <div className="space-y-1.5">
                      <Label htmlFor="processo-procedimento">Processo</Label>
                      <Select value={selectedProcessId} onValueChange={setSelectedProcessId}>
                        <SelectTrigger id="processo-procedimento"><SelectValue placeholder="Selecione o processo" /></SelectTrigger>
                        <SelectContent>
                          {approvedProcesses.map((processo) => (
                            <SelectItem key={processo.id} value={processo.id}>{processo.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedProcess && (
                        <p className="text-xs text-muted-foreground">
                          {[selectedProcess.responsavel, buildMapVersionLabel(selectedProcessPayload)].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  )
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="nome-independente">Nome do procedimento</Label>
                      <Input id="nome-independente" value={independentDraft.title} onChange={(e) => setIndependentDraft((current) => ({ ...current, title: e.target.value }))} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="area-independente">Área responsável</Label>
                      <Input id="area-independente" value={independentDraft.area} onChange={(e) => setIndependentDraft((current) => ({ ...current, area: e.target.value }))} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="dono-independente">Responsável pelo documento</Label>
                      <Input id="dono-independente" value={independentDraft.owner} onChange={(e) => setIndependentDraft((current) => ({ ...current, owner: e.target.value }))} />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="tipo-documento">Tipo</Label>
                  <Select value={tipoDocumento} onValueChange={(valor) => setTipoDocumento(valor as TipoProcedimento)}>
                    <SelectTrigger id="tipo-documento"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(["Procedimento", "Instrução de Trabalho"] as TipoProcedimento[]).map((tipo) => (
                        <SelectItem key={tipo} value={tipo}>
                          {tipo} ({MODELO_DO_PETER[tipo].sigla}){sourceMode === "linked_process" && tipoRecomendado === tipo ? " · recomendado" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground" title={recomendacao?.motivo}>
                    {tipoDocumento === "Procedimento" ? "Fluxo entre áreas" : "Tarefa de um cargo"}
                  </p>
                </div>

                {sourceMode === "linked_process" && <DocumentoDeApoio valor={documentoApoio} onChange={setDocumentoApoio} />}

                {isGenerating && (
                  <div className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground" role="status">
                    <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
                    <span>Escrevendo o procedimento… as atividades são escritas em paralelo e pode levar até 1 minuto.</span>
                  </div>
                )}
              </>
            )}
          </div>

          <DialogFooter className="shrink-0 gap-2 border-t px-4 py-3 sm:justify-between sm:px-6">
            {preview ? (
              <>
                <Button variant="ghost" onClick={() => setEditandoTexto((atual) => !atual)}>
                  {editandoTexto ? <><Eye className="mr-2 h-4 w-4" /> Ver documento</> : <><FileText className="mr-2 h-4 w-4" /> Editar texto</>}
                </Button>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button variant="outline" onClick={() => { setPreview(null); setPreviewMarkdown(""); setEditandoTexto(false); }}>Descartar</Button>
                  <Button onClick={handleSaveDocument} disabled={!previewMarkdown.trim() || isPersisting}>
                    <CheckCircle2 className="mr-2 h-4 w-4" /> {isPersisting ? "Salvando..." : "Salvar rascunho"}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button
                  variant="link"
                  className="h-auto px-0 text-muted-foreground"
                  onClick={() => setSourceMode((atual) => (atual === "linked_process" ? "independent" : "linked_process"))}
                >
                  {sourceMode === "linked_process" ? "Criar sem processo mapeado" : "Usar um processo mapeado"}
                </Button>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button variant="outline" onClick={() => setIsNewDocumentOpen(false)}>Cancelar</Button>
                  <Button onClick={handleGeneratePreview} disabled={isGenerating || (sourceMode === "linked_process" && !selectedProcessId)}>
                    <FilePlus2 className="mr-2 h-4 w-4" /> {isGenerating ? "Gerando..." : "Gerar"}
                  </Button>
                </div>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(viewingDoc)} onOpenChange={(open) => !open && setViewingDoc(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{viewingDoc?.title}</DialogTitle>
            <DialogDescription>
              {[viewingDoc?.code, viewingDoc?.revision, viewingDoc?.status].filter(Boolean).join(" • ")}
            </DialogDescription>
          </DialogHeader>
          {viewingDoc ? (
            <div className="flex flex-wrap gap-2">
              {viewingDoc.sourceMode === "linked_process" ? (
                <Badge variant="outline" className="gap-1">
                  <LinkIcon className="h-3.5 w-3.5" />
                  Vinculado ao processo: <Link className="underline" to={viewingDoc.processLink || "#"}>{viewingDoc.processName}</Link> — {viewingDoc.linkedMapRevision || "Rev.00"}
                </Badge>
              ) : (
                <Badge variant="outline">📄 Procedimento independente — sem vínculo com processo</Badge>
              )}
            </div>
          ) : null}
          {newerApprovedRevision && viewingDoc ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">O processo vinculado possui uma versão mais recente ({newerApprovedRevision}). Deseja iniciar uma revisão deste procedimento?</p>
                  <Button
                    className="mt-3"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setViewingDoc(null);
                      setReviewingDoc(viewingDoc);
                      setReviewSourceMode("linked_process");
                      setReviewProcessId(viewingDoc.processId || "");
                      setReviewIndependentDraft({
                        title: viewingDoc.title,
                        area: viewingDoc.area,
                        owner: viewingDoc.documentOwner,
                        procedureCategory: viewingDoc.procedureCategory,
                      });
                    }}
                  >
                    <GitBranch className="mr-2 h-4 w-4" /> Iniciar revisão
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
          {viewingDoc ? (
            <Tabs defaultValue="documento">
              <TabsList>
                <TabsTrigger value="documento">Documento</TabsTrigger>
                <TabsTrigger value="texto">Texto</TabsTrigger>
              </TabsList>
              <TabsContent value="documento">
                {/* Como sai no PDF: cabeçalho, tabelas e rodapé. Sem scripts (sandbox vazio). */}
                <iframe
                  title="Pré-visualização do documento"
                  sandbox=""
                  className="h-[60vh] w-full rounded-md border bg-white"
                  srcDoc={documentoHtml(viewingDoc.contentMarkdown, dadosDoCabecalho(viewingDoc, logoDaVisualizacao))}
                />
              </TabsContent>
              <TabsContent value="texto">
                <Textarea readOnly className="min-h-[60vh] font-mono text-xs" value={viewingDoc.contentMarkdown} />
              </TabsContent>
            </Tabs>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingDoc)} onOpenChange={(open) => !open && setEditingDoc(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Editar documento</DialogTitle>
            <DialogDescription>Disponível apenas para documentos em Rascunho ou Em revisão.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input value={editingDoc?.title || ""} onChange={(e) => setEditingDoc((current) => current ? { ...current, title: e.target.value } : current)} />
            </div>
            <div className="space-y-2">
              <Label>Conteúdo</Label>
              <Textarea className="min-h-[420px] font-mono text-xs" value={editingDoc?.contentMarkdown || ""} onChange={(e) => setEditingDoc((current) => current ? { ...current, contentMarkdown: e.target.value } : current)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingDoc(null)}>Cancelar</Button>
            <Button onClick={handleSaveEdit}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(reviewingDoc)} onOpenChange={(open) => !open && setReviewingDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revisar documento</DialogTitle>
            <DialogDescription>
              A nova revisão incrementa o número da versão, registra o motivo e permite redefinir a origem do procedimento.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setReviewSourceMode("linked_process")}
                className={`rounded-xl border p-4 text-left transition ${reviewSourceMode === "linked_process" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
              >
                <div className="font-medium">🔗 Vinculado a processo mapeado</div>
                <p className="mt-2 text-sm text-muted-foreground">Mantém rastreabilidade com o processo e a revisão do mapa.</p>
              </button>
              <button
                type="button"
                onClick={() => setReviewSourceMode("independent")}
                className={`rounded-xl border p-4 text-left transition ${reviewSourceMode === "independent" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
              >
                <div className="font-medium">📄 Procedimento independente</div>
                <p className="mt-2 text-sm text-muted-foreground">Segue sem vínculo com processo mapeado.</p>
              </button>
            </div>
            {reviewSourceMode === "linked_process" ? (
              <div className="space-y-2">
                <Label>Processo vinculado</Label>
                {approvedProcesses.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                    {NO_APPROVED_PROCESSES_MESSAGE}
                  </div>
                ) : (
                  <Select value={reviewProcessId} onValueChange={setReviewProcessId}>
                    <SelectTrigger><SelectValue placeholder="Selecione o processo" /></SelectTrigger>
                    <SelectContent>
                      {approvedProcesses.map((processo) => (
                        <SelectItem key={processo.id} value={processo.id}>
                          {processo.nome} • Aprovado
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            ) : (
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Nome do procedimento</Label>
                  <Input value={reviewIndependentDraft.title} onChange={(e) => setReviewIndependentDraft((current) => ({ ...current, title: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Área responsável</Label>
                  <Input value={reviewIndependentDraft.area} onChange={(e) => setReviewIndependentDraft((current) => ({ ...current, area: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Responsável pelo documento</Label>
                  <Input value={reviewIndependentDraft.owner} onChange={(e) => setReviewIndependentDraft((current) => ({ ...current, owner: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={reviewIndependentDraft.procedureCategory} onValueChange={(value) => setReviewIndependentDraft((current) => ({ ...current, procedureCategory: value as ProcedureCategory }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PROCEDURE_CATEGORIES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="quem-revisou">Quem revisou</Label>
              <EscolherPessoa id="quem-revisou" pessoas={pessoasDaEmpresa} nome={reviewedBy} onChange={(nome) => setReviewedBy(nome)} />
            </div>
            <div className="space-y-2">
              <Label>Motivo da revisão</Label>
              <Textarea value={reviewReason} onChange={(e) => setReviewReason(e.target.value)} placeholder="Ex.: ajuste no fluxo de aprovação comercial." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewingDoc(null)}>Cancelar</Button>
            <Button onClick={handleReview}>
              <RotateCcw className="mr-2 h-4 w-4" /> Criar nova revisão
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(approvalDoc)} onOpenChange={(open) => !open && setApprovalDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aprovação do documento</DialogTitle>
            <DialogDescription>Registre o encaminhamento, aprovação ou reprovação com responsável e data.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Ação</Label>
              <Select value={approvalDecision} onValueChange={(value) => setApprovalDecision(value as ApprovalDecision)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="submit">Enviar para aprovação</SelectItem>
                  <SelectItem value="approve">Aprovar</SelectItem>
                  <SelectItem value="reject">Reprovar</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="responsavel-aprovacao">Responsável</Label>
              <EscolherPessoa
                id="responsavel-aprovacao"
                pessoas={pessoasDaEmpresa}
                nome={approvalName}
                onChange={(nome, cargo) => {
                  setApprovalName(nome);
                  if (cargo !== null) setApprovalRole(cargo);
                }}
              />
            </div>
            {/* Quem vem do cadastro já traz o cargo; só quem é digitado precisa informar. */}
            {!pessoasDaEmpresa.some((pessoa) => pessoa.nome === approvalName) && (
              <div className="space-y-2">
                <Label htmlFor="cargo-aprovacao">Cargo do responsável</Label>
                <Input id="cargo-aprovacao" value={approvalRole} onChange={(e) => setApprovalRole(e.target.value)} />
              </div>
            )}
            <div className="space-y-2">
              <Label>Observação</Label>
              <Textarea value={approvalComment} onChange={(e) => setApprovalComment(e.target.value)} placeholder="Opcional" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApprovalDoc(null)}>Cancelar</Button>
            <Button onClick={handleApproval}>
              {approvalDecision === "approve" ? <CheckCircle2 className="mr-2 h-4 w-4" /> : <XCircle className="mr-2 h-4 w-4" />}
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(distributionDoc)} onOpenChange={(open) => !open && setDistributionDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Distribuir documento</DialogTitle>
            <DialogDescription>Escolha quem recebe o procedimento. Cada pessoa ganha um link para ler e confirmar a leitura.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="distribuido-por">Distribuído por</Label>
              <EscolherPessoa id="distribuido-por" pessoas={pessoasDaEmpresa} nome={distributedBy} onChange={(nome) => setDistributedBy(nome)} />
            </div>
            {semEstrutura ? (
              <div className="space-y-2">
                <Label>Áreas ou pessoas</Label>
                <Textarea value={distributionRecipients} onChange={(e) => setDistributionRecipients(e.target.value)} placeholder="Uma por linha ou separadas por vírgula." />
              </div>
            ) : (
              <EscolherDestinatarios distribuicao={distribuicao} />
            )}
            {distributionDoc && <SituacaoDasLeituras distribuicao={distribuicao} documento={distributionDoc} />}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDistributionDoc(null)}>Fechar</Button>
            <Button onClick={handleDistribution}>
              <Send className="mr-2 h-4 w-4" /> Registrar distribuição
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
