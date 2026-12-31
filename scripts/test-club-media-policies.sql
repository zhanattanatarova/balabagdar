-- Read-only regression check of the LIVE storage policy expressions.
-- Run using the database read-query tool; no users or files are created.
-- Public image URLs are intentionally outside authenticated folder management.
WITH actors AS (
  SELECT
    '318a106a-13ec-404f-9ef5-e86ea288c6b6'::uuid AS owner_id,
    '00000000-0000-0000-0000-000000000099'::uuid AS outsider_id
), scenarios AS (
  SELECT v.* FROM actors a CROSS JOIN LATERAL (VALUES
    ('owner avatar', a.owner_id, 'club-media', a.owner_id::text || '/avatar.jpg', true),
    ('owner gallery', a.owner_id, 'club-media', a.owner_id::text || '/gallery/photo.jpg', true),
    ('foreign folder', a.owner_id, 'club-media', a.outsider_id::text || '/avatar.jpg', false),
    ('foreign nested folder', a.owner_id, 'club-media', a.outsider_id::text || '/' || a.owner_id::text || '/photo.jpg', false),
    ('root file', a.owner_id, 'club-media', 'avatar.jpg', false),
    ('other bucket', a.owner_id, 'announcement-media', a.owner_id::text || '/avatar.jpg', false),
    ('unassigned user own folder', a.outsider_id, 'club-media', a.outsider_id::text || '/avatar.jpg', false),
    ('unassigned user foreign folder', a.outsider_id, 'club-media', a.owner_id::text || '/avatar.jpg', false),
    ('guest', NULL::uuid, 'club-media', a.owner_id::text || '/avatar.jpg', false)
  ) AS v(scenario, user_id, bucket_id, name, expected)
), checks AS (
  SELECT s.*, c.command, c.stage,
    COALESCE(string_agg('(' || replace(
      CASE WHEN c.stage = 'check' THEN COALESCE(p.with_check, p.qual, 'true') ELSE COALESCE(p.qual, 'true') END,
      'auth.uid()', COALESCE(quote_literal(s.user_id::text) || '::uuid', 'NULL::uuid')
    ) || ')', ' OR ') FILTER (WHERE p.policyname IS NOT NULL), 'false') AS expression
  FROM scenarios s
  CROSS JOIN (VALUES ('SELECT', 'using'), ('INSERT', 'check'), ('UPDATE', 'using'), ('UPDATE', 'check')) c(command, stage)
  LEFT JOIN pg_policies p ON p.schemaname = 'storage' AND p.tablename = 'objects'
    AND p.permissive = 'PERMISSIVE' AND p.cmd IN (c.command, 'ALL')
    AND (CASE WHEN s.user_id IS NULL THEN 'anon'::name ELSE 'authenticated'::name END = ANY(p.roles) OR 'public'::name = ANY(p.roles))
  GROUP BY s.scenario, s.user_id, s.bucket_id, s.name, s.expected, c.command, c.stage
), evaluated AS (
  SELECT scenario, command, stage, expected,
    ((xpath('//allowed/text()', query_to_xml(format(
      'SELECT COALESCE((%s), false) AS allowed FROM (SELECT %L::text AS bucket_id, %L::text AS name) objects',
      expression, bucket_id, name
    ), false, true, '')))[1]::text)::boolean AS actual
  FROM checks
)
SELECT count(*) AS checks,
  bool_and(actual = expected) AS all_passed,
  jsonb_agg(jsonb_build_object('scenario', scenario, 'command', command, 'stage', stage, 'expected', expected, 'actual', actual)
    ORDER BY scenario, command, stage) AS results
FROM evaluated;