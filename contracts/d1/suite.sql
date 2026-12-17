-- Gerado automaticamente por contracts/d1/generate-sql.mjs a partir de suite.tables.json.
-- Contrato: 1.0.0 | Banco: suite | Conta: agency.
-- Não edite este arquivo manualmente; altere o manifesto JSON e rode o gerador.

PRAGMA foreign_keys = ON;

-- clients (itens #116, #129): Cadastro de clientes da agência para agrupar sites, propostas, contratos, pessoas convidadas e relatórios.
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  legal_name TEXT,
  contact_email TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'archived')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients (status);

-- users (itens #81, #93, #104, #129, #186): Pessoas que acessam o painel da agência ou a área do cliente, com PIN de desbloqueio e controle de tentativas.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  is_suite_owner INTEGER NOT NULL DEFAULT 0 CHECK (is_suite_owner IN (0, 1)),
  pin_hash TEXT,
  pin_failed_attempts INTEGER NOT NULL DEFAULT 0,
  pin_locked_until TEXT,
  status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'active', 'disabled')),
  invited_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_status ON users (status);

-- user_passkeys (itens #104, #201): Credenciais WebAuthn (passkeys) registradas por cada pessoa para login sem senha.
CREATE TABLE IF NOT EXISTS user_passkeys (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  credential_id TEXT NOT NULL UNIQUE,
  public_key TEXT NOT NULL,
  counter INTEGER NOT NULL DEFAULT 0,
  device_name TEXT,
  transports_json TEXT,
  last_used_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_user_passkeys_user_id ON user_passkeys (user_id);

-- magic_links (itens #104, #138): Links mágicos de login e convites enviados pelo Resend, com validade curta e uso único.
CREATE TABLE IF NOT EXISTS magic_links (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('login', 'invite')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  requested_ip TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_magic_links_email_expires ON magic_links (email, expires_at);

-- sessions (itens #81, #104): Sessões autenticadas de navegadores no painel e na área do cliente, desbloqueadas pelo PIN de 4 dígitos.
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  unlocked_at TEXT,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_sessions_user_expires ON sessions (user_id, expires_at);

-- api_tokens (itens #126): Tokens pessoais emitidos para operar a API HTTP e o servidor MCP por HTTP com as permissões do papel da pessoa.
CREATE TABLE IF NOT EXISTS api_tokens (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  scopes_json TEXT NOT NULL DEFAULT '[]',
  last_used_at TEXT,
  expires_at TEXT,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_api_tokens_user_id ON api_tokens (user_id);

-- sites (itens #82, #103, #110, #116, #129, #189): Registro operacional dos sites gerenciados na VPS da suíte, vinculando cliente, pasta local, repositório GitHub e recursos públicos do Cloudflare.
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY NOT NULL,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  domain TEXT NOT NULL,
  repo_full_name TEXT NOT NULL,
  local_path TEXT NOT NULL UNIQUE,
  hosting_provider TEXT NOT NULL DEFAULT 'cloudflare-workers' CHECK (hosting_provider IN ('cloudflare-workers', 'cloudflare-pages', 'netlify', 'vercel', 'vps-static')),
  d1_database_id TEXT,
  r2_bucket TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('setup', 'active', 'paused', 'archived')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_sites_client_id ON sites (client_id);
CREATE INDEX IF NOT EXISTS idx_sites_status ON sites (status);

-- site_memberships (itens #93, #106, #129, #186): Papel específico de cada pessoa em cada site, controlando acesso ao construtor, código, aprovações e alertas.
CREATE TABLE IF NOT EXISTS site_memberships (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'developer', 'designer', 'editor', 'reviewer', 'client')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (site_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_site_memberships_user_id ON site_memberships (user_id);

-- proposals (itens #116, #118, #200): Propostas comerciais apresentadas na área do cliente com registro de aceite (nome, data e IP).
CREATE TABLE IF NOT EXISTS proposals (
  id TEXT PRIMARY KEY NOT NULL,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  site_id TEXT REFERENCES sites(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  billing_model TEXT NOT NULL CHECK (billing_model IN ('hourly', 'package')),
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'BRL',
  estimated_hours REAL,
  scope_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'accepted', 'rejected', 'expired')),
  valid_until TEXT,
  accepted_by_name TEXT,
  accepted_at TEXT,
  accepted_ip TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_proposals_client_status ON proposals (client_id, status);

-- contracts (itens #116, #117, #118, #129): Contratos firmados com o cliente para controlar valor por hora ou pacote, teto mensal e alertas de orçamento.
CREATE TABLE IF NOT EXISTS contracts (
  id TEXT PRIMARY KEY NOT NULL,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  proposal_id TEXT REFERENCES proposals(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  billing_model TEXT NOT NULL CHECK (billing_model IN ('hourly', 'package')),
  hourly_rate_cents INTEGER,
  monthly_hours_limit REAL,
  package_amount_cents INTEGER,
  currency TEXT NOT NULL DEFAULT 'BRL',
  alert_threshold_pct INTEGER NOT NULL DEFAULT 80 CHECK (alert_threshold_pct BETWEEN 1 AND 100),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended')),
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_contracts_client_status ON contracts (client_id, status);

-- time_entries (itens #116, #117, #129): Registro de horas trabalhadas por pessoas em cada tarefa SITEPEC, por cronômetro ou lançamento manual.
CREATE TABLE IF NOT EXISTS time_entries (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  contract_id TEXT REFERENCES contracts(id) ON DELETE SET NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  task_id TEXT NOT NULL,
  description TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  duration_seconds INTEGER,
  source TEXT NOT NULL CHECK (source IN ('timer', 'manual')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_time_entries_site_task ON time_entries (site_id, task_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_contract_started ON time_entries (contract_id, started_at);

-- agent_runs (itens #105, #117, #187, #198): Registro de sessões de agentes em terminais e chamadas de IA no elemento, com quem pediu, duração, tokens e custo.
CREATE TABLE IF NOT EXISTS agent_runs (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  task_id TEXT,
  requested_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK (kind IN ('task-agent', 'inline-ai')),
  agent_name TEXT NOT NULL,
  model TEXT NOT NULL,
  effort TEXT,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'interrupted', 'cancelled')),
  started_at TEXT,
  finished_at TEXT,
  duration_seconds INTEGER,
  input_tokens INTEGER,
  output_tokens INTEGER,
  cost_usd REAL,
  terminal_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_agent_runs_site_task ON agent_runs (site_id, task_id);
CREATE INDEX IF NOT EXISTS idx_agent_runs_status ON agent_runs (status);

-- task_queue (itens #176, #206): Fila única de tarefas por site, garantindo uma branch ativa e um agente por vez em cada site.
CREATE TABLE IF NOT EXISTS task_queue (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  position INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'active', 'interrupted', 'completed', 'cancelled')),
  requested_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  started_at TEXT,
  finished_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_task_queue_site_status_pos ON task_queue (site_id, status, position);
CREATE UNIQUE INDEX IF NOT EXISTS idx_task_queue_one_active_per_site ON task_queue (site_id) WHERE status = 'active';

-- page_locks (itens #191): Trava de edição por página no construtor, para pessoa ou agente, com expiração por inatividade e pedido de vez.
CREATE TABLE IF NOT EXISTS page_locks (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  route TEXT NOT NULL,
  holder_type TEXT NOT NULL CHECK (holder_type IN ('user', 'agent')),
  holder_user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  holder_agent_run_id TEXT REFERENCES agent_runs(id) ON DELETE CASCADE,
  acquired_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  heartbeat_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  requested_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  requested_at TEXT,
  UNIQUE (site_id, route)
);
CREATE INDEX IF NOT EXISTS idx_page_locks_expires_at ON page_locks (expires_at);

-- encrypted_secrets (itens #177, #190): Chaves cifradas de integrações da agência e de cada site (DataForSEO, Composio, PageSpeed, Resend, Turnstile, Unsplash e IA), decifradas com a chave mestra da VPS.
CREATE TABLE IF NOT EXISTS encrypted_secrets (
  id TEXT PRIMARY KEY NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('agency', 'site')),
  site_id TEXT REFERENCES sites(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  key_name TEXT NOT NULL,
  ciphertext TEXT NOT NULL,
  iv TEXT NOT NULL,
  auth_tag TEXT NOT NULL,
  key_version INTEGER NOT NULL DEFAULT 1,
  last_tested_at TEXT,
  last_test_status TEXT CHECK (last_test_status IS NULL OR last_test_status IN ('ok', 'failed')),
  updated_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (scope, site_id, provider, key_name)
);
CREATE INDEX IF NOT EXISTS idx_encrypted_secrets_site_provider ON encrypted_secrets (site_id, provider);

-- license_state (itens #132, #134, #135, #152, #204): Estado local da licença por serial e da instalação da VPS ou modo local, sincronizado diariamente com o servidor de licenças.
CREATE TABLE IF NOT EXISTS license_state (
  id TEXT PRIMARY KEY NOT NULL,
  serial_masked TEXT,
  installation_id TEXT NOT NULL UNIQUE,
  mode TEXT NOT NULL DEFAULT 'vps' CHECK (mode IN ('vps', 'local')),
  update_channel TEXT NOT NULL DEFAULT 'stable' CHECK (update_channel IN ('stable', 'beta')),
  installed_version TEXT NOT NULL,
  latest_version TEXT,
  max_installations INTEGER NOT NULL DEFAULT 5,
  active_installations INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'grace', 'expired', 'unlicensed')),
  last_checked_at TEXT,
  grace_until TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- suite_branding (itens #138, #201, #206): Identidade white label da agência usada na área do cliente, nos e-mails do Resend, nos PDFs e na página de manutenção.
CREATE TABLE IF NOT EXISTS suite_branding (
  id TEXT PRIMARY KEY NOT NULL,
  agency_name TEXT NOT NULL,
  panel_domain TEXT NOT NULL,
  client_domain TEXT NOT NULL,
  logo_r2_key TEXT,
  primary_color TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  email_from_name TEXT NOT NULL,
  email_from_address TEXT NOT NULL,
  support_email TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- webhooks (itens #126): Webhooks de saída configurados para notificar sistemas externos sobre entregas, deploys, leads, alertas e aprovações.
CREATE TABLE IF NOT EXISTS webhooks (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT REFERENCES sites(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  events_json TEXT NOT NULL,
  secret_ref_id TEXT REFERENCES encrypted_secrets(id) ON DELETE SET NULL,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  last_status_code INTEGER,
  last_delivered_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_webhooks_site_enabled ON webhooks (site_id, enabled);

-- audit_logs (itens #128, #177, #191): Trilha de auditoria imutável de acessos, convites, mudanças de papel, edições, aprovações, merges, deploys, uso de chaves, exportação de leads, travas e ações de agentes.
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT REFERENCES sites(id) ON DELETE SET NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('user', 'agent', 'system')),
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  metadata_json TEXT,
  ip_address TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_site_created ON audit_logs (site_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_created ON audit_logs (actor_user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_created ON audit_logs (action, created_at);
