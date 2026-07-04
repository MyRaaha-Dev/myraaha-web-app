
CREATE TABLE IF NOT EXISTS public.explore_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_table text NOT NULL,
  source_sector text,
  source_role_name text NOT NULL,
  role_name text NOT NULL,
  sector_name text,
  sub_sector_name text,
  industry_family text,
  industry_name text,
  domain_name text,
  sub_domain_name text,
  function_name text,
  job_family text,
  career_cluster text,
  career_pathway_cluster text,
  summary text,
  keywords text[] DEFAULT '{}'::text[],
  tags text[] DEFAULT '{}'::text[],
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS explore_cards_source_role_uniq
  ON public.explore_cards (source_table, source_sector, source_role_name);
CREATE INDEX IF NOT EXISTS explore_cards_role_name_idx ON public.explore_cards (lower(role_name));
CREATE INDEX IF NOT EXISTS explore_cards_sector_idx ON public.explore_cards (source_sector);
CREATE INDEX IF NOT EXISTS explore_cards_keywords_gin ON public.explore_cards USING gin(keywords);

GRANT SELECT ON public.explore_cards TO anon, authenticated;
GRANT ALL ON public.explore_cards TO service_role;
ALTER TABLE public.explore_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Explore cards are publicly viewable" ON public.explore_cards;
CREATE POLICY "Explore cards are publicly viewable" ON public.explore_cards FOR SELECT USING (true);

CREATE OR REPLACE FUNCTION public.backfill_explore_cards()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  intel_tables text[] := ARRAY[
    'career_intel_agri_env_natural_resources','career_intel_education','career_intel_energy_utilities',
    'career_intel_financial_services','career_intel_govt_public_sector','career_intel_healthcare_life_sciences',
    'career_intel_hospitality_tourism_travel','career_intel_legal_prof_services','career_intel_manufacturing_engineering',
    'career_intel_media_ent_creative','career_intel_ngo_development','career_intel_real_estate_construction',
    'career_intel_retail_consumer_goods','career_intel_sports','career_intel_tech_it',
    'career_intel_telecommunications','career_intel_transport_logistics'
  ];
  tbl text;
  total integer := 0;
  inserted integer;
BEGIN
  FOREACH tbl IN ARRAY intel_tables LOOP
    EXECUTE format($f$
      INSERT INTO public.explore_cards (
        source_table, source_sector, source_role_name,
        role_name, sector_name, sub_sector_name, industry_family, industry_name,
        domain_name, sub_domain_name, function_name, job_family,
        career_cluster, career_pathway_cluster, summary, keywords, tags
      )
      SELECT %L, sector_name, role_name,
        role_name, sector_name, sub_sector_name, industry_family, industry_name,
        domain_name, sub_domain_name, function_name, job_family,
        career_cluster, career_pathway_cluster,
        format('Explore %%s — a %%s role in the %%s sector%%s%%s.',
          role_name,
          COALESCE(job_family, function_name, 'career'),
          COALESCE(sector_name, 'this'),
          CASE WHEN industry_name IS NOT NULL THEN ' within '||industry_name ELSE '' END,
          CASE WHEN domain_name IS NOT NULL THEN ' ('||domain_name||')' ELSE '' END
        ),
        ARRAY(SELECT DISTINCT lower(trim(k)) FROM unnest(ARRAY[
          sector_name, sub_sector_name, industry_family, industry_name,
          domain_name, sub_domain_name, function_name, job_family,
          career_cluster, career_pathway_cluster
        ]) k WHERE k IS NOT NULL AND length(trim(k)) > 0),
        ARRAY[COALESCE(sector_name,''), COALESCE(domain_name,''), COALESCE(job_family,'')]::text[]
      FROM (
        SELECT DISTINCT ON (sector_name, role_name) *
        FROM public.%I
        WHERE role_name IS NOT NULL AND length(trim(role_name)) > 0
        ORDER BY sector_name, role_name, id
      ) src
      ON CONFLICT (source_table, source_sector, source_role_name) DO NOTHING
    $f$, tbl, tbl);
    GET DIAGNOSTICS inserted = ROW_COUNT;
    total := total + inserted;
  END LOOP;
  RETURN total;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.backfill_explore_cards() FROM PUBLIC, anon, authenticated;

SELECT public.backfill_explore_cards();

CREATE OR REPLACE FUNCTION public.get_role_cards(
  _role_name text,
  _sector text DEFAULT NULL,
  _source_table text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_career jsonb;
  v_story jsonb;
  v_challenge jsonb;
  v_explore jsonb;
BEGIN
  IF _role_name IS NULL OR length(trim(_role_name)) = 0 THEN
    RAISE EXCEPTION 'role_name required';
  END IF;

  SELECT to_jsonb(c) INTO v_career FROM public.career_cards c
   WHERE c.source_role_name = _role_name
     AND (_sector IS NULL OR c.source_sector = _sector)
     AND (_source_table IS NULL OR c.source_table = _source_table)
   ORDER BY c.created_at DESC LIMIT 1;

  SELECT to_jsonb(s) INTO v_story FROM public.career_stories s
   WHERE s.source_role_name = _role_name
     AND (_sector IS NULL OR s.source_sector = _sector)
     AND (_source_table IS NULL OR s.source_table = _source_table)
     AND s.is_active = true
   ORDER BY s.created_at DESC LIMIT 1;

  SELECT to_jsonb(ch) INTO v_challenge FROM public.domain_challenge_cards ch
   WHERE ch.source_role_name = _role_name
     AND (_sector IS NULL OR ch.source_sector = _sector)
     AND (_source_table IS NULL OR ch.source_table = _source_table)
     AND ch.is_active = true
   ORDER BY ch.created_at DESC LIMIT 1;

  SELECT to_jsonb(e) INTO v_explore FROM public.explore_cards e
   WHERE e.source_role_name = _role_name
     AND (_sector IS NULL OR e.source_sector = _sector)
     AND (_source_table IS NULL OR e.source_table = _source_table)
     AND e.is_active = true
   ORDER BY e.created_at DESC LIMIT 1;

  RETURN jsonb_build_object(
    'role_name', _role_name,
    'sector', _sector,
    'source_table', _source_table,
    'career_card', v_career,
    'story_card', v_story,
    'challenge_card', v_challenge,
    'explore_card', v_explore
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_role_cards(text, text, text) TO anon, authenticated;
