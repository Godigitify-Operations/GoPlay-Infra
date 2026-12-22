-- Prisma keeps its migration history in public._prisma_migrations. Like every
-- other table, it gets row level security (no policies), so Supabase's Data API
-- can't read it. Skipped where the table doesn't exist (tests apply the SQL directly).
DO $$
BEGIN
  IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
    ALTER TABLE public._prisma_migrations ENABLE ROW LEVEL SECURITY;
  END IF;
END
$$;
