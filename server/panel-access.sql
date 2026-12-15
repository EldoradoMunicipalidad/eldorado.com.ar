CREATE TABLE IF NOT EXISTS panel_access_activation (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  activated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS panel_accounts (
  username text PRIMARY KEY,
  panel text NOT NULL,
  password_hash text NOT NULL,
  credential_version integer NOT NULL DEFAULT 1,
  nombre text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  last_login timestamptz,
  primary_account boolean NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS panel_accounts_panel_idx ON panel_accounts (panel);

CREATE TABLE IF NOT EXISTS panel_sessions (
  token_hash text PRIMARY KEY,
  username text NOT NULL REFERENCES panel_accounts (username) ON DELETE CASCADE,
  credential_version integer NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS panel_sessions_username_idx ON panel_sessions (username);
