import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Network,
  ClipboardList,
  FileText,
  Settings,
  LogOut,
  Building2,
  ListChecks,
  Bot,
  Gauge,
  Briefcase,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { lerEmpresaAtiva, trocarEmpresaAtiva, useEmpresaAtiva } from "@/lib/empresa-ativa";
import { supabase } from "@/integrations/supabase/client";
import { listarEmpresasDoUsuario } from "@/lib/empresas-do-usuario";
import type { Session } from "@supabase/supabase-js";
import { useEhConsultor } from "@/lib/perfil";

const mainItems = [
  { title: "Peter", url: "/inicio", icon: Bot },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Processos", url: "/processos", icon: ClipboardList },
  { title: "Documentos", url: "/documentos", icon: FileText },
  { title: "Indicadores", url: "/indicadores", icon: Gauge },
  { title: "Plano de Ação", url: "/plano-de-acao", icon: ListChecks },
  { title: "Relatórios", url: "/relatorios", icon: FileText },
];

// Painel das empresas clientes, só para quem atende várias (Consultor).
const itemMinhasEmpresas = { title: "Minhas empresas", url: "/minhas-empresas", icon: Briefcase };

const configItems = [{ title: "Configurações", url: "/configuracoes", icon: Settings }];

type EmpresaOption = {
  id: string;
  nome: string;
  segmento?: string | null;
  logo_url?: string | null;
  perfil?: string;
};

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path: string) => location.pathname.startsWith(path);
  const consultor = useEhConsultor();
  const empresaAtiva = useEmpresaAtiva();
  const [empresas, setEmpresas] = useState<EmpresaOption[]>([]);
  const [loadingEmpresas, setLoadingEmpresas] = useState(true);
  const [empresaId, setEmpresaId] = useState<string | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    try {
      const stored = window.localStorage.getItem("process:activeEmpresaId");
      return stored || undefined;
    } catch {
      return undefined;
    }
  });
  // O painel "Minhas empresas" (Configurações) também troca a empresa: o seletor acompanha.
  useEffect(() => {
    if (empresaAtiva && empresaAtiva !== empresaId) setEmpresaId(empresaAtiva);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresaAtiva]);

  useEffect(() => {
    let isMounted = true;
    let inFlight: Promise<void> | null = null;

    const runLoad = async (session: Session | null) => {
      if (!isMounted) return;
      if (!session?.user) {
        setEmpresas([]);
        setLoadingEmpresas(false);
        return;
      }
      setLoadingEmpresas(true);
      const { data, error } = await listarEmpresasDoUsuario();
      if (!isMounted) return;
      if (error || !Array.isArray(data)) {
        setEmpresas([]);
        setLoadingEmpresas(false);
        return;
      }
      const seen = new Set<string>();
      const list = (data as Array<Record<string, unknown>>)
        .map((e) => ({
          id: String(e.id),
          nome: String(e.nome),
          segmento: e.segmento == null ? null : String(e.segmento),
          logo_url: e.logo_url == null ? null : String(e.logo_url),
          perfil: e.perfil == null ? undefined : String(e.perfil),
        }))
        .filter((e) => {
          if (seen.has(e.id)) return false;
          seen.add(e.id);
          return true;
        });
      setEmpresas(list);
      setLoadingEmpresas(false);
      if (list.length === 0) return;
      const guardada = lerEmpresaAtiva();
      const nextId = guardada && list.some((e) => e.id === guardada) ? guardada : list[0].id;
      setEmpresaId(nextId);
      // Só avisa as telas se a empresa guardada não existia mais (troca de verdade).
      if (nextId !== guardada) trocarEmpresaAtiva(nextId, list.find((e) => e.id === nextId)?.nome ?? "");
    };

    const loadEmpresas = (session: Session | null) => {
      const prev = inFlight ?? Promise.resolve();
      const next = prev.then(() => runLoad(session));
      inFlight = next.finally(() => {
        if (inFlight === next) inFlight = null;
      });
      return inFlight;
    };

    const bootstrap = async () => {
      const { data } = await supabase.auth.getSession();
      await loadEmpresas(data.session);
    };

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadEmpresas(session);
    });

    const handleRefresh = () => {
      void supabase.auth.getSession().then(({ data }) => loadEmpresas(data.session));
    };
    window.addEventListener("empresas:refresh", handleRefresh);

    void bootstrap();

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
      window.removeEventListener("empresas:refresh", handleRefresh);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4 group-data-[collapsible=icon]:p-2">
        {!collapsed ? (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-accent">
                  <Network className="h-5 w-5 text-sidebar-accent-foreground" />
                </div>
                <div>
                  <h2 className="text-sm font-bold tracking-tight text-sidebar-foreground">
                    Peter
                  </h2>
                  <p className="text-[10px] text-sidebar-foreground/60">by Piero Garcia</p>
                </div>
              </div>
              <SidebarTrigger className="shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-[0.08em] text-sidebar-foreground/60 flex items-center gap-1">
                <Building2 className="h-[0.7rem] w-[0.7rem]" />
                Empresa atual
              </Label>
              <Select
                value={empresaId}
                onValueChange={(value) => {
                  // Defer state update so Radix can finish unmounting the
                  // popover portal before React re-renders. Avoids the
                  // "removeChild ... not a child of this node" DOM error.
                  queueMicrotask(() => {
                    setEmpresaId(value);
                    trocarEmpresaAtiva(value, empresas.find((e) => e.id === value)?.nome ?? "");
                  });
                }}
              >
                <SelectTrigger
                  translate="no"
                  className="h-8 px-2 text-xs text-black [&>span]:text-black notranslate"
                >
                  <SelectValue placeholder="Selecione a empresa" />
                </SelectTrigger>
                <SelectContent>
                  {loadingEmpresas ? (
                    <SelectItem value="__loading__" disabled>
                      Carregando empresas...
                    </SelectItem>
                  ) : empresas.length === 0 ? (
                    <SelectItem value="__none__" disabled>
                      Nenhuma empresa cadastrada
                    </SelectItem>
                  ) : (
                    empresas.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.nome}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <SidebarTrigger className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-accent">
              <Network className="h-5 w-5 text-sidebar-accent-foreground" />
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {(consultor ? [...mainItems.slice(0, 2), itemMinhasEmpresas, ...mainItems.slice(2)] : mainItems).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                  >
                    <NavLink
                      to={item.url}
                      end={item.url === "/dashboard"}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Sistema</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {configItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                  >
                    <NavLink
                      to={item.url}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sair" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
