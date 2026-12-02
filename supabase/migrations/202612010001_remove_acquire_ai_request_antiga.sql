-- Remove a versão antiga de acquire_ai_request(uuid). Ela era security definer, executável sem login,
-- não checava quem chamava e criava a tabela ai_request_log por conta própria. Nada a usa: o controle
-- de uso da IA (supabase/functions/_shared/quota.ts) chama a versão
-- acquire_ai_request(uuid, text, integer, integer, integer), que exige login e fica intacta.
-- Pode rodar mais de uma vez.
drop function if exists public.acquire_ai_request(uuid);
