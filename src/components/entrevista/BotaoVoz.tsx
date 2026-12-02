import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { mensagemDaFuncao } from "@/lib/erro-da-funcao";

// Abaixo do limite de 10 MB da função de transcrição.
const DURACAO_MAXIMA_S = 9 * 60;

// Formato que o navegador grava e a OpenAI aceita: webm no Chrome, Edge e Firefox; mp4 no Safari.
function formatoDeGravacao(): { mimeType: string; extensao: string } | null {
  if (typeof MediaRecorder === "undefined") return null;
  if (MediaRecorder.isTypeSupported("audio/webm")) return { mimeType: "audio/webm", extensao: "webm" };
  if (MediaRecorder.isTypeSupported("audio/mp4")) return { mimeType: "audio/mp4", extensao: "mp4" };
  return null;
}

const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Grava a resposta falada e devolve o texto transcrito para o entrevistado revisar antes de enviar.
export function BotaoVoz({ companyId, disabled, onTexto }: { companyId: string | null; disabled?: boolean; onTexto: (texto: string) => void }) {
  const { toast } = useToast();
  const [estado, setEstado] = useState<"parado" | "gravando" | "transcrevendo">("parado");
  const [segundos, setSegundos] = useState(0);
  const gravadorRef = useRef<MediaRecorder | null>(null);
  const formato = formatoDeGravacao();

  useEffect(() => {
    if (estado !== "gravando") return;
    const timer = window.setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [estado]);

  useEffect(() => {
    if (estado === "gravando" && segundos >= DURACAO_MAXIMA_S) gravadorRef.current?.stop();
  }, [estado, segundos]);

  // Solta o microfone se a tela fechar no meio da gravação.
  useEffect(() => () => gravadorRef.current?.stream.getTracks().forEach((track) => track.stop()), []);

  if (!formato) return null;

  const transcrever = async (audio: Blob) => {
    setEstado("transcrevendo");
    try {
      const corpo = new FormData();
      corpo.append("audio", new File([audio], `resposta.${formato.extensao}`, { type: formato.mimeType }));
      corpo.append("company_id", companyId ?? "");
      const { data, error } = await supabase.functions.invoke("ai-transcrever-audio", { body: corpo });
      if (error) throw error;
      const texto = typeof data?.texto === "string" ? data.texto : "";
      if (texto) onTexto(texto);
      else toast({ title: "Não entendi o áudio", description: "Fale mais perto do microfone ou digite a resposta." });
    } catch (error) {
      toast({ title: "Não foi possível transcrever", description: await mensagemDaFuncao(error, "Tente de novo ou digite a resposta."), variant: "destructive" });
    } finally {
      setEstado("parado");
    }
  };

  const gravar = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const gravador = new MediaRecorder(stream, { mimeType: formato.mimeType });
      const partes: Blob[] = [];
      gravador.ondataavailable = (evento) => evento.data.size && partes.push(evento.data);
      gravador.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        gravadorRef.current = null;
        void transcrever(new Blob(partes, { type: formato.mimeType }));
      };
      gravadorRef.current = gravador;
      setSegundos(0);
      gravador.start();
      setEstado("gravando");
    } catch {
      toast({ title: "Microfone bloqueado", description: "Permita o uso do microfone no navegador para responder por voz.", variant: "destructive" });
    }
  };

  if (estado === "gravando") {
    return (
      <Button type="button" variant="destructive" className="shrink-0" onClick={() => gravadorRef.current?.stop()} aria-label="Parar gravação e transcrever">
        <Square className="h-4 w-4 sm:mr-2" />
        <span className="hidden tabular-nums sm:inline">{relogio(segundos)}</span>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="shrink-0"
      onClick={() => void gravar()}
      disabled={disabled || estado === "transcrevendo" || !companyId}
      aria-label={estado === "transcrevendo" ? "Transcrevendo a resposta" : "Responder por voz"}
      title="Responder por voz"
    >
      {estado === "transcrevendo" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
    </Button>
  );
}
