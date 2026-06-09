
-- 1. Esquema auth para compatibilidad
CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE IF NOT EXISTS auth.users (
    id UUID PRIMARY KEY,
    email TEXT,
    raw_user_meta_data JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Mock auth.uid()
CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID AS $$ 
    SELECT id FROM auth.users LIMIT 1; 
$$ LANGUAGE sql STABLE;

-- 3. Esquema Base
\i '_temp_docs/sql/001_initial_schema.sql'

-- 4. Aplicar Migraciones de Mejora (Campos extra)
\i '_temp_docs/sql/004_add_project_fields.sql'
\i '_temp_docs/sql/005_fix_quote_number.sql'
\i '_temp_docs/sql/006_fix_rls_policies.sql'
\i '_temp_docs/sql/007_entity_metrics_rpc.sql'
\i '_temp_docs/sql/008_add_access_code.sql'
\i '_temp_docs/sql/009_quote_summary_rpc.sql'

-- 5. Parches manuales para logo_url y estados faltantes
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS project_name TEXT DEFAULT '';
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE agencies ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Asegurar estados de cotización que existen en los datos
ALTER TYPE quote_status ADD VALUE IF NOT EXISTS 'opened';
ALTER TYPE quote_status ADD VALUE IF NOT EXISTS 'negotiated';

-- 6. Insertar Datos
INSERT INTO auth.users (id, email) VALUES ('c9e7ea42-e96b-4b61-a881-c24c284de6e4', 'marco.chajon@gmail.com') ON CONFLICT DO NOTHING;

\i 'supabase_temp_docs/users_rows.sql'
\i 'supabase_temp_docs/agencies_rows.sql'
\i 'supabase_temp_docs/brands_rows.sql'
\i 'supabase_temp_docs/contacts_rows.sql'
\i 'supabase_temp_docs/quote_templates_rows.sql'
\i 'supabase_temp_docs/quotes_rows.sql'
\i 'supabase_temp_docs/activity_log_rows.sql'
