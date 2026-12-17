-- Gerado automaticamente por contracts/d1/generate-sql.mjs a partir de site.tables.json.
-- Contrato: 1.0.0 | Banco: site | Conta: site-owner.
-- Não edite este arquivo manualmente; altere o manifesto JSON e rode o gerador.

PRAGMA foreign_keys = ON;

-- integration_calls (itens #23, #26, #32, #121): Registro bruto de cada chamada a DataForSEO, PageSpeed, GA4, Search Console, Unsplash e IA, com custo e resposta para reprocessamento.
CREATE TABLE IF NOT EXISTS integration_calls (
  id TEXT PRIMARY KEY NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('dataforseo', 'pagespeed', 'ga4', 'search-console', 'unsplash', 'ai-images')),
  endpoint TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  cost_usd REAL NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  duration_ms INTEGER,
  called_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_integration_calls_source_called ON integration_calls (source, called_at);

-- metrics (itens #23, #26, #62, #178): Série histórica de métricas extraídas por data, rota, consulta, aparelho e fonte, lida pelo painel, pela PAGESPEC e pelo bloco measurement.
CREATE TABLE IF NOT EXISTS metrics (
  id TEXT PRIMARY KEY NOT NULL,
  call_id TEXT REFERENCES integration_calls(id) ON DELETE SET NULL,
  metric_date TEXT NOT NULL,
  route TEXT,
  query TEXT,
  device TEXT CHECK (device IS NULL OR device IN ('desktop', 'tablet', 'mobile')),
  source TEXT NOT NULL CHECK (source IN ('dataforseo', 'pagespeed', 'ga4', 'search-console', 'uptime')),
  metric_name TEXT NOT NULL,
  metric_value REAL NOT NULL,
  unit TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_metrics_route_date_name ON metrics (route, metric_date, metric_name);
CREATE INDEX IF NOT EXISTS idx_metrics_source_date ON metrics (source, metric_date);

-- captures (itens #28, #56, #159, #171): Índice das capturas (PNG, HTML e DOM) gravadas pelo Playwright no bucket R2 do dono, incluindo prints diários da cápsula do tempo.
CREATE TABLE IF NOT EXISTS captures (
  id TEXT PRIMARY KEY NOT NULL,
  route TEXT NOT NULL,
  locale TEXT NOT NULL,
  device TEXT NOT NULL CHECK (device IN ('desktop', 'tablet', 'mobile')),
  kind TEXT NOT NULL CHECK (kind IN ('before', 'after', 'daily', 'preview', 'import')),
  task_id TEXT,
  deploy_id TEXT,
  png_r2_key TEXT NOT NULL,
  html_r2_key TEXT,
  dom_r2_key TEXT,
  axe_critical_count INTEGER NOT NULL DEFAULT 0,
  axe_serious_count INTEGER NOT NULL DEFAULT 0,
  axe_moderate_count INTEGER NOT NULL DEFAULT 0,
  axe_minor_count INTEGER NOT NULL DEFAULT 0,
  captured_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_captures_route_device_date ON captures (route, device, captured_at);
CREATE INDEX IF NOT EXISTS idx_captures_task_id ON captures (task_id);

-- axe_violations (itens #56, #182): Violações de acessibilidade reportadas pelo axe-core em cada captura para o portão de qualidade e o mapa do site.
CREATE TABLE IF NOT EXISTS axe_violations (
  id TEXT PRIMARY KEY NOT NULL,
  capture_id TEXT NOT NULL REFERENCES captures(id) ON DELETE CASCADE,
  rule_id TEXT NOT NULL,
  impact TEXT NOT NULL CHECK (impact IN ('critical', 'serious', 'moderate', 'minor')),
  selector TEXT NOT NULL,
  help_text TEXT NOT NULL,
  nodes_count INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_axe_violations_capture_impact ON axe_violations (capture_id, impact);

-- automation_runs (itens #22, #67, #111, #206): Histórico de execuções das automações agendadas do site, incluindo atrasos recuperados e monitoramento de produção.
CREATE TABLE IF NOT EXISTS automation_runs (
  id TEXT PRIMARY KEY NOT NULL,
  job_id TEXT NOT NULL,
  job_kind TEXT NOT NULL,
  trigger_source TEXT NOT NULL CHECK (trigger_source IN ('schedule', 'manual', 'catchup', 'deploy')),
  status TEXT NOT NULL CHECK (status IN ('running', 'success', 'failed', 'skipped')),
  delayed_seconds INTEGER NOT NULL DEFAULT 0,
  summary TEXT,
  error_message TEXT,
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_automation_runs_job_started ON automation_runs (job_id, started_at);

-- builder_revisions (itens #192): Revisões gravadas a cada Salvar do construtor na branch da tarefa, permitindo restaurar antes do commit.
CREATE TABLE IF NOT EXISTS builder_revisions (
  id TEXT PRIMARY KEY NOT NULL,
  route TEXT NOT NULL,
  locale TEXT NOT NULL,
  task_id TEXT NOT NULL,
  author_user_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  summary TEXT NOT NULL,
  diff_json TEXT NOT NULL,
  capture_id TEXT REFERENCES captures(id) ON DELETE SET NULL,
  committed_sha TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_builder_revisions_route_created ON builder_revisions (route, created_at);
CREATE INDEX IF NOT EXISTS idx_builder_revisions_task_id ON builder_revisions (task_id);

-- reviews (itens #94, #158, #165): Aprovações, pedidos de revisão e reprovações item a item de páginas, landings, stories de widgets, tema, layout e conteúdo.
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('page', 'landing', 'widget-story', 'theme', 'layout', 'content')),
  target_id TEXT NOT NULL,
  route TEXT,
  locale TEXT,
  task_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'changes-requested', 'rejected')),
  reviewer_user_id TEXT,
  reviewer_name TEXT,
  capture_id TEXT REFERENCES captures(id) ON DELETE SET NULL,
  notes TEXT,
  decided_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_reviews_status_target ON reviews (status, target_type);
CREATE INDEX IF NOT EXISTS idx_reviews_task_id ON reviews (task_id);

-- comments (itens #94, #165, #183): Comentários de revisor e cliente presos a uma seção ou nó na prévia, com aparelho e captura do momento.
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY NOT NULL,
  route TEXT NOT NULL,
  locale TEXT NOT NULL,
  node_id TEXT NOT NULL,
  device TEXT NOT NULL CHECK (device IN ('desktop', 'tablet', 'mobile')),
  capture_id TEXT REFERENCES captures(id) ON DELETE SET NULL,
  review_id TEXT REFERENCES reviews(id) ON DELETE SET NULL,
  author_user_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'converted-to-task')),
  converted_task_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_comments_route_status ON comments (route, status);

-- leads (itens #50, #120, #194): Caixa de leads opcional gravada pelo Worker do site no D1 do dono, com consentimento LGPD, reenvio por webhook e retenção configurável.
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY NOT NULL,
  route TEXT NOT NULL,
  form_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  utm_campaign TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  payload_json TEXT NOT NULL,
  consent_granted INTEGER NOT NULL CHECK (consent_granted IN (0, 1)),
  consent_recorded_at TEXT NOT NULL,
  external_status TEXT,
  webhook_sent_at TEXT,
  is_test INTEGER NOT NULL DEFAULT 0 CHECK (is_test IN (0, 1)),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_leads_route_created ON leads (route, created_at);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_created ON leads (utm_campaign, created_at);
CREATE INDEX IF NOT EXISTS idx_leads_expires_at ON leads (expires_at);

-- client_requests (itens #202): Pedidos abertos pelo cliente na área dele (texto, página, ponto na prévia e anexos), sujeitos à triagem da equipe antes de virar tarefa.
CREATE TABLE IF NOT EXISTS client_requests (
  id TEXT PRIMARY KEY NOT NULL,
  route TEXT,
  node_id TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  attachments_json TEXT,
  capture_id TEXT REFERENCES captures(id) ON DELETE SET NULL,
  requested_by_user_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'inbox' CHECK (status IN ('inbox', 'needs-details', 'accepted', 'rejected', 'completed')),
  triage_notes TEXT,
  triaged_by_user_id TEXT,
  estimated_minutes INTEGER,
  task_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_client_requests_status_created ON client_requests (status, created_at);

-- suggestions (itens #86, #87): Fila de sugestões de melhoria geradas por regras fixas após coletas ou pelo agente de análise semanal.
CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('rule', 'agent')),
  rule_id TEXT,
  route TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  proof_json TEXT NOT NULL,
  period_start TEXT,
  period_end TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'converted-to-task', 'dismissed')),
  task_id TEXT,
  dismissed_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_suggestions_status_route ON suggestions (status, route);

-- chart_annotations (itens #88, #159, #178): Marcas verticais exibidas nos gráficos de dados e na cápsula do tempo (deploys, tarefas, landings, importações e eventos manuais).
CREATE TABLE IF NOT EXISTS chart_annotations (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('deploy', 'task', 'landing', 'import', 'manual')),
  route TEXT,
  ref_id TEXT,
  label TEXT NOT NULL,
  description TEXT,
  occurred_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_chart_annotations_occurred ON chart_annotations (occurred_at);

-- alerts (itens #80, #111, #142, #186, #206): Alertas do site sobre queda de posição ou desempenho, landing vencendo, falha de automação, violação grave de axe e indisponibilidade.
CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  audience TEXT NOT NULL DEFAULT 'team' CHECK (audience IN ('team', 'all')),
  route TEXT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'resolved')),
  channels_sent_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_alerts_status_audience ON alerts (status, audience, created_at);

-- test_runs (itens #115, #161, #172): Histórico das execuções da suíte de testes e do portão de qualidade por tarefa e por página.
CREATE TABLE IF NOT EXISTS test_runs (
  id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT,
  suite_kind TEXT NOT NULL CHECK (suite_kind IN ('unit', 'component', 'e2e', 'links', 'axe', 'visual-regression', 'pagespeed', 'quality-gate')),
  route TEXT,
  status TEXT NOT NULL CHECK (status IN ('pass', 'fail', 'flaky')),
  passed_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  summary_json TEXT,
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_test_runs_task_started ON test_runs (task_id, started_at);

-- monthly_reports (itens #89, #200): Índice dos relatórios mensais gerados em PDF e página HTML no bucket R2 do dono, com link compartilhável.
CREATE TABLE IF NOT EXISTS monthly_reports (
  id TEXT PRIMARY KEY NOT NULL,
  period_month TEXT NOT NULL,
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  pdf_r2_key TEXT NOT NULL,
  html_r2_key TEXT NOT NULL,
  share_token_hash TEXT NOT NULL UNIQUE,
  generated_by TEXT NOT NULL,
  generated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_period ON monthly_reports (period_month, generated_at);
