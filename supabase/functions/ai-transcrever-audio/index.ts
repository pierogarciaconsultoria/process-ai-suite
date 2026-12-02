import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { authenticateRequest, authorizeCompany, errorResponse, requireString } from "../_shared/auth.ts";
import { fetchWithAiQuota } from "../_shared/quota.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Cerca de 10 minutos de fala em webm/opus; o limite da OpenAI é 25 MB.
const TAMANHO_MAXIMO = 10 * 1024 * 1024;

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Transcreve a resposta falada na entrevista. O áudio não é guardado: só o texto volta para o navegador.
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { client, user } = await authenticateRequest(req);
    const form = await req.formData();
    const companyId = requireString(form.get("company_id"), "company_id");
    await authorizeCompany(client, user.id, companyId);

    const audio = form.get("audio");
    if (!(audio instanceof File) || audio.size === 0) return json({ error: "Nenhum áudio recebido." }, 400);
    if (audio.size > TAMANHO_MAXIMO) return json({ error: "Gravação longa demais. Fale em partes de até 10 minutos." }, 413);

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) return json({ error: "Nenhuma chave de IA configurada (OPENAI_API_KEY)." }, 500);

    const envio = new FormData();
    envio.append("file", audio, audio.name || "resposta.webm");
    envio.append("model", Deno.env.get("OPENAI_TRANSCRIBE_MODEL") ?? "gpt-4o-mini-transcribe");
    envio.append("language", "pt");
    envio.append("prompt", "Entrevista de mapeamento de processos de uma empresa brasileira: atividades, cargos, sistemas, aprovações, indicadores.");

    const baseUrl = Deno.env.get("OPENAI_BASE_URL") ?? "https://api.openai.com/v1";
    // Uma unidade de consumo por KB de áudio.
    const resposta = await fetchWithAiQuota(client, "ai-transcrever-audio", companyId, Math.ceil(audio.size / 1024), `${baseUrl}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: envio,
    });

    if (!resposta.ok) {
      if (resposta.status === 429) return json({ error: "Limite de requisições excedido. Tente novamente em alguns segundos." }, 429);
      console.error("Falha na transcrição:", resposta.status, await resposta.text());
      return json({ error: "Não foi possível transcrever o áudio. Tente de novo ou digite a resposta." }, 502);
    }

    const { text } = await resposta.json();
    return json({ texto: typeof text === "string" ? text.trim() : "" });
  } catch (e) {
    return errorResponse(e, corsHeaders);
  }
});
