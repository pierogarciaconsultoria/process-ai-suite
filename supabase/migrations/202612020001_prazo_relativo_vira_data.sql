-- Ações já criadas com prazo relativo em texto ("Sugestão: em até 30 dias", "Dentro de 3 meses")
-- passam a ter data, contada do dia em que a ação foi criada (o dia da aprovação do plano). Assim
-- entram na contagem de atrasadas. Mesma regra do app (interpretarPrazo): o primeiro "N dias",
-- "N semanas" ou "N meses" do texto; mês longo para no último dia (30/11 + 3 meses = 28/02).
-- Só mexe em ações sem data. Pode rodar mais de uma vez.
update public.acoes a
   set prazo = case
         when r.m[2] like 'dia%' then a.created_at::date + r.m[1]::int
         when r.m[2] like 'semana%' then a.created_at::date + r.m[1]::int * 7
         else (a.created_at::date + make_interval(months => r.m[1]::int))::date
       end,
       quando_texto = ''
  from (
    select id, regexp_match(lower(quando_texto), '(\d{1,3})\s*(dias?|semanas?|m[eê]s(?:es)?)') as m
      from public.acoes
     where prazo is null
  ) r
 where a.id = r.id
   and r.m is not null
   and r.m[1]::int > 0;
