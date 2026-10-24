-- =============================================================================
-- NEO CARGO — ESQUEMA COMPLETO Y MIGRACIÓN PARA NUEVO PROYECTO SUPABASE
-- =============================================================================

-- 1. Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tipos ENUM personalizados
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'quote_status') THEN
        CREATE TYPE public.quote_status AS ENUM ('draft', 'sent', 'accepted', 'rejected', 'opened', 'negotiated');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'currency_code') THEN
        CREATE TYPE public.currency_code AS ENUM ('GTQ', 'USD');
    END IF;
END $$;

-- 3. Tablas principales (primero las tablas para evitar errores de referencia)

-- public.users
CREATE TABLE IF NOT EXISTS public.users (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text UNIQUE NOT NULL,
    name text,
    avatar_url text,
    settings jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- public.brands
CREATE TABLE IF NOT EXISTS public.brands (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL,
    notes text,
    logo_url text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- public.agencies
CREATE TABLE IF NOT EXISTS public.agencies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL,
    email text,
    phone text,
    address text,
    notes text,
    logo_url text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- public.contacts
CREATE TABLE IF NOT EXISTS public.contacts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL,
    email text,
    phone text,
    notes text,
    logo_url text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- public.quotes
CREATE TABLE IF NOT EXISTS public.quotes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    quote_number text UNIQUE NOT NULL,
    brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
    agency_id uuid REFERENCES public.agencies(id) ON DELETE SET NULL,
    contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
    status public.quote_status DEFAULT 'draft'::quote_status,
    currency public.currency_code DEFAULT 'GTQ'::currency_code,
    exchange_rate numeric DEFAULT 1,
    subtotal numeric DEFAULT 0,
    tax numeric DEFAULT 0,
    total numeric DEFAULT 0,
    total_final numeric,
    total_base numeric DEFAULT 0,
    valid_until date,
    notes text,
    terms text,
    data jsonb DEFAULT '{"taxes": [], "extras": [], "sections": []}'::jsonb,
    public_uuid uuid UNIQUE DEFAULT gen_random_uuid(),
    opened_at timestamp with time zone,
    responded_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    project_name text DEFAULT ''::text,
    description text DEFAULT ''::text,
    access_code text,
    deleted_at timestamp with time zone,
    delivery_photo_url text,
    delivery_notes text
);

-- public.quote_templates
CREATE TABLE IF NOT EXISTS public.quote_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL,
    description text,
    data jsonb DEFAULT '{"taxes": [], "extras": [], "sections": []}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- public.item_templates
CREATE TABLE IF NOT EXISTS public.item_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category text,
    name text NOT NULL,
    description text,
    unit text DEFAULT 'día'::text,
    price numeric DEFAULT 0,
    currency public.currency_code DEFAULT 'GTQ'::currency_code,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- public.exchange_rates
CREATE TABLE IF NOT EXISTS public.exchange_rates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    from_currency public.currency_code NOT NULL,
    to_currency public.currency_code DEFAULT 'GTQ'::currency_code,
    rate numeric NOT NULL,
    effective_date date DEFAULT CURRENT_DATE,
    created_at timestamp with time zone DEFAULT now()
);

-- public.activity_log
CREATE TABLE IF NOT EXISTS public.activity_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_id uuid REFERENCES public.quotes(id) ON DELETE CASCADE,
    action text NOT NULL,
    metadata jsonb DEFAULT '{}'::jsonb,
    ip_address text,
    user_agent text,
    created_at timestamp with time zone DEFAULT now()
);

-- public.delivery_notes
CREATE TABLE IF NOT EXISTS public.delivery_notes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    delivery_number text UNIQUE NOT NULL,
    date date NOT NULL,
    retiro_entrega text,
    retiro_telefono text,
    retiro_direccion text,
    retiro_unidad text,
    entrega_entrega text,
    entrega_telefono text,
    entrega_direccion text,
    items jsonb DEFAULT '[]'::jsonb,
    firma_entrega_nombre text,
    firma_entrega_data text,
    firma_recibe_nombre text,
    firma_recibe_data text,
    firma_piloto_nombre text,
    firma_piloto_data text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    deleted_at timestamp with time zone,
    status text DEFAULT 'draft'::text
);

-- 4. Funciones auxiliares y de negocio (usando estándar $$)
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email, name = EXCLUDED.name;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_total_base()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.currency = 'GTQ' THEN
    NEW.total_base := COALESCE(NEW.total_final, NEW.total);
  ELSE
    NEW.total_base := COALESCE(NEW.total_final, NEW.total) * COALESCE(NEW.exchange_rate, 1);
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_delivery_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  current_year  TEXT;
  max_num       INT;
  next_sequence INT;
BEGIN
  current_year := TO_CHAR(NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'America/Guatemala', 'YYYY');

  SELECT COALESCE(
    MAX(
      CAST(
        SPLIT_PART(delivery_number, '-', 2) AS INT
      )
    ), 0
  )
  INTO max_num
  FROM delivery_notes
  WHERE delivery_number LIKE 'ENV-%-' || current_year;

  IF max_num < 300 THEN
    next_sequence := 300;
  ELSE
    next_sequence := max_num + 1;
  END IF;

  RETURN 'ENV-' || LPAD(next_sequence::TEXT, 3, '0') || '-' || current_year;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_quote_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  current_year  TEXT;
  current_month TEXT;
  next_sequence INT;
BEGIN
  current_year  := TO_CHAR(NOW(), 'YYYY');
  current_month := TO_CHAR(NOW(), 'MM');

  SELECT COALESCE(
    MAX(
      CASE
        WHEN SPLIT_PART(quote_number, '-', 2) ~ '^\d+$'
        THEN CAST(SPLIT_PART(quote_number, '-', 2) AS INT)
        ELSE 0
      END
    ), 0
  ) + 1
  INTO next_sequence
  FROM quotes
  WHERE (quote_number LIKE 'MAC-%-' || current_year OR quote_number LIKE 'NEO-%-' || current_year)
  AND user_id = auth.uid();

  RETURN 'NEO-' || LPAD(next_sequence::TEXT, 3, '0') || '-' || current_month || '-' || current_year;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_entity_metrics(p_entity_type text, p_entity_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    result JSON;
    col_name TEXT;
BEGIN
    col_name := p_entity_type || '_id';

    EXECUTE format(
        'SELECT json_build_object(
            ''billing'', COALESCE(SUM(total_base) FILTER (WHERE status = ''accepted''), 0),
            ''approved_quotes'', COUNT(*) FILTER (WHERE status = ''accepted''),
            ''last_work'', MAX(created_at) FILTER (WHERE status = ''accepted'')
        )
        FROM quotes
        WHERE %I = $1 AND user_id = auth.uid()',
        col_name
    ) INTO result USING p_entity_id;

    RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_quote_summary(p_user_id uuid)
RETURNS TABLE(status quote_status, count bigint)
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT q.status, COUNT(*) AS count
    FROM quotes q
    WHERE q.user_id = p_user_id AND q.deleted_at IS NULL
    GROUP BY q.status;
$$;

-- 5. Triggers
DROP TRIGGER IF EXISTS users_updated_at ON public.users;
CREATE TRIGGER users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

DROP TRIGGER IF EXISTS brands_updated_at ON public.brands;
CREATE TRIGGER brands_updated_at BEFORE UPDATE ON public.brands FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS agencies_updated_at ON public.agencies;
CREATE TRIGGER agencies_updated_at BEFORE UPDATE ON public.agencies FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS contacts_updated_at ON public.contacts;
CREATE TRIGGER contacts_updated_at BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS quotes_updated_at ON public.quotes;
CREATE TRIGGER quotes_updated_at BEFORE UPDATE ON public.quotes FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS quotes_total_base ON public.quotes;
CREATE TRIGGER quotes_total_base BEFORE INSERT OR UPDATE ON public.quotes FOR EACH ROW EXECUTE FUNCTION calculate_total_base();

DROP TRIGGER IF EXISTS quote_templates_updated_at ON public.quote_templates;
CREATE TRIGGER quote_templates_updated_at BEFORE UPDATE ON public.quote_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS item_templates_updated_at ON public.item_templates;
CREATE TRIGGER item_templates_updated_at BEFORE UPDATE ON public.item_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS delivery_notes_updated_at ON public.delivery_notes;
CREATE TRIGGER delivery_notes_updated_at BEFORE UPDATE ON public.delivery_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 6. Índices
CREATE INDEX IF NOT EXISTS idx_quote_templates_user ON public.quote_templates (user_id);
CREATE INDEX IF NOT EXISTS idx_item_templates_user ON public.item_templates (user_id);
CREATE INDEX IF NOT EXISTS idx_item_templates_cat ON public.item_templates (category);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_user ON public.exchange_rates (user_id);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_pair ON public.exchange_rates (from_currency, to_currency);
CREATE INDEX IF NOT EXISTS idx_activity_quote ON public.activity_log (quote_id);
CREATE INDEX IF NOT EXISTS idx_activity_created ON public.activity_log (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_user ON public.quotes (user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_brand ON public.quotes (brand_id);
CREATE INDEX IF NOT EXISTS idx_quotes_agency ON public.quotes (agency_id);
CREATE INDEX IF NOT EXISTS idx_quotes_contact ON public.quotes (contact_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON public.quotes (status);
CREATE INDEX IF NOT EXISTS idx_quotes_created ON public.quotes (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_public_uuid ON public.quotes (public_uuid);
CREATE INDEX IF NOT EXISTS idx_agencies_user ON public.agencies (user_id);
CREATE INDEX IF NOT EXISTS idx_agencies_name ON public.agencies (name);
CREATE INDEX IF NOT EXISTS idx_brands_user ON public.brands (user_id);
CREATE INDEX IF NOT EXISTS idx_brands_name ON public.brands (name);
CREATE INDEX IF NOT EXISTS idx_contacts_user ON public.contacts (user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_name ON public.contacts (name);
CREATE INDEX IF NOT EXISTS idx_delivery_notes_status ON public.delivery_notes (status);
CREATE INDEX IF NOT EXISTS idx_delivery_notes_user ON public.delivery_notes (user_id);
CREATE INDEX IF NOT EXISTS idx_delivery_notes_number ON public.delivery_notes (delivery_number);
CREATE INDEX IF NOT EXISTS idx_delivery_notes_created ON public.delivery_notes (created_at DESC);

-- 7. Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_notes ENABLE ROW LEVEL SECURITY;

-- Políticas RLS optimizadas
DROP POLICY IF EXISTS "Users: own profile" ON public.users;
CREATE POLICY "Users: own profile" ON public.users FOR ALL TO public USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Brands: own data" ON public.brands;
CREATE POLICY "Brands: own data" ON public.brands FOR ALL TO public USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Agencies: own data" ON public.agencies;
CREATE POLICY "Agencies: own data" ON public.agencies FOR ALL TO public USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Contacts: own data" ON public.contacts;
CREATE POLICY "Contacts: own data" ON public.contacts FOR ALL TO public USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Quotes: own data" ON public.quotes;
CREATE POLICY "Quotes: own data" ON public.quotes FOR ALL TO public USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Public: read active quotes by uuid" ON public.quotes;
CREATE POLICY "Public: read active quotes by uuid" ON public.quotes FOR SELECT TO anon USING (status = ANY (ARRAY['sent'::quote_status, 'accepted'::quote_status, 'rejected'::quote_status]));

DROP POLICY IF EXISTS "Templates: own data" ON public.quote_templates;
CREATE POLICY "Templates: own data" ON public.quote_templates FOR ALL TO public USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Items: own data" ON public.item_templates;
CREATE POLICY "Items: own data" ON public.item_templates FOR ALL TO public USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Rates: own data" ON public.exchange_rates;
CREATE POLICY "Rates: own data" ON public.exchange_rates FOR ALL TO public USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Activity: own quotes" ON public.activity_log;
CREATE POLICY "Activity: own quotes" ON public.activity_log FOR SELECT TO public USING (
  EXISTS (SELECT 1 FROM quotes WHERE quotes.id = activity_log.quote_id AND quotes.user_id = (select auth.uid()))
);

DROP POLICY IF EXISTS "DeliveryNotes: own data" ON public.delivery_notes;
CREATE POLICY "DeliveryNotes: own data" ON public.delivery_notes FOR ALL TO public USING ((select auth.uid()) = user_id);
