
-- 1. Esquema Base (Saltamos auth porque ya existe en Supabase)
\i '_temp_docs/sql/001_initial_schema.sql'

-- 2. Aplicar Migraciones de Mejora (Campos extra)
\i '_temp_docs/sql/004_add_project_fields.sql'
\i '_temp_docs/sql/005_fix_quote_number.sql'
\i '_temp_docs/sql/006_fix_rls_policies.sql'
\i '_temp_docs/sql/007_entity_metrics_rpc.sql'
\i '_temp_docs/sql/008_add_access_code.sql'
\i '_temp_docs/sql/009_quote_summary_rpc.sql'

-- 3. Parches manuales para campos que faltan en los archivos .sql
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS project_name TEXT DEFAULT '';
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE agencies ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Asegurar estados de cotización
ALTER TYPE quote_status ADD VALUE IF NOT EXISTS 'opened';
ALTER TYPE quote_status ADD VALUE IF NOT EXISTS 'negotiated';

-- 4. INSERTAR DATOS
-- Deshabilitamos triggers temporalmente para que no fallen las FK de auth.users si aún no te has registrado en el nuevo proyecto
SET session_replication_role = 'replica';

\i 'supabase_temp_docs/users_rows.sql'
\i 'supabase_temp_docs/agencies_rows.sql'
\i 'supabase_temp_docs/brands_rows.sql'
\i 'supabase_temp_docs/contacts_rows.sql'
\i 'supabase_temp_docs/quote_templates_rows.sql'
\i 'supabase_temp_docs/quotes_rows.sql'
\i 'supabase_temp_docs/activity_log_rows.sql'

SET session_replication_role = 'origin';
