import { CheckCircle2, CircleDashed, Minus, TrendingDown, TrendingUp, XCircle } from "lucide-react";
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import {
  COR_SITUACAO,
  formatarMeta,
  formatarValor,
  rotuloPeriodo,
  ROTULO_SITUACAO,
  situacao,
  tendencia,
  ultimaMedicao,
  type Indicador,
  type Medicao,
  type Situacao,
} from "@/lib/indicadores";

const ICONE_SITUACAO: Record<Situacao, typeof CheckCircle2> = {
  dentro: CheckCircle2,
  fora: XCircle,
  sem_meta: CircleDashed,
  sem_resultado: CircleDashed,
};

const TENDENCIA = {
  melhorou: { icone: TrendingUp, texto: "Melhorou", cor: "text-success" },
  piorou: { icone: TrendingDown, texto: "Piorou", cor: "text-destructive" },
  igual: { icone: Minus, texto: "Igual ao anterior", cor: "text-muted-foreground" },
} as const;

const config = { valor: { label: "Resultado", color: "hsl(var(--grafico-linha))" } } satisfies ChartConfig;

// Um cartão por indicador: último resultado em destaque, situação e a evolução contra a meta.
function CartaoIndicador({ indicador, medicoes, periodos }: { indicador: Indicador; medicoes: Medicao[]; periodos: string[] }) {
  const ultima = ultimaMedicao(medicoes, indicador.id);
  const estado = situacao(indicador, ultima?.valor);
  const Icone = ICONE_SITUACAO[estado];
  const rumo = tendencia(indicador, medicoes);
  const dados = periodos.map((periodo) => ({
    periodo: rotuloPeriodo(periodo),
    valor: medicoes.find((medicao) => medicao.indicador_id === indicador.id && medicao.periodo === periodo)?.valor ?? null,
  }));
  const temDados = dados.some((ponto) => ponto.valor !== null);

  return (
    <Card>
      <CardHeader className="space-y-1 pb-2">
        <CardTitle className="text-base">{indicador.nome}</CardTitle>
        <p className="text-xs text-muted-foreground">
          Meta {formatarMeta(indicador)}
          {indicador.responsavel && ` · ${indicador.responsavel}`}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-3xl font-bold tabular-nums">{ultima ? formatarValor(ultima.valor, indicador.unidade) : "—"}</div>
            <div className="text-xs text-muted-foreground">{ultima ? rotuloPeriodo(ultima.periodo) : "Nenhum resultado lançado"}</div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant="outline" className={`gap-1 ${COR_SITUACAO[estado]}`}>
              <Icone className="h-3.5 w-3.5" aria-hidden /> {ROTULO_SITUACAO[estado]}
            </Badge>
            {rumo && (() => {
              const { icone: Seta, texto, cor } = TENDENCIA[rumo];
              return <span className={`flex items-center gap-1 text-xs ${cor}`}><Seta className="h-3.5 w-3.5" aria-hidden /> {texto}</span>;
            })()}
          </div>
        </div>
        {temDados ? (
          <ChartContainer config={config} className="aspect-auto h-36 w-full">
            <LineChart data={dados} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="periodo" tickLine={false} axisLine={false} tickMargin={6} interval="preserveStartEnd" fontSize={11} />
              <YAxis tickLine={false} axisLine={false} width={40} fontSize={11} domain={["auto", "auto"]} />
              {indicador.meta !== null && (
                <ReferenceLine
                  y={indicador.meta}
                  stroke="hsl(var(--muted-foreground))"
                  strokeDasharray="4 4"
                  label={{ value: "Meta", position: "insideTopRight", fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                />
              )}
              <ChartTooltip
                cursor={{ stroke: "hsl(var(--border))" }}
                content={<ChartTooltipContent formatter={(valor) => formatarValor(Number(valor), indicador.unidade)} />}
              />
              <Line dataKey="valor" type="monotone" stroke="var(--color-valor)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: "hsl(var(--card))" }} activeDot={{ r: 5 }} connectNulls />
            </LineChart>
          </ChartContainer>
        ) : (
          <p className="flex h-36 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">Lance o primeiro resultado para ver a evolução.</p>
        )}
      </CardContent>
    </Card>
  );
}

export function PainelIndicadores({ indicadores, medicoes, periodos }: { indicadores: Indicador[]; medicoes: Medicao[]; periodos: string[] }) {
  if (indicadores.length === 0) return null;
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {indicadores.map((indicador) => <CartaoIndicador key={indicador.id} indicador={indicador} medicoes={medicoes} periodos={periodos} />)}
    </div>
  );
}
