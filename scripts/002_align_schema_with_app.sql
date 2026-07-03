ALTER TABLE public.maintenance_records
  DROP CONSTRAINT IF EXISTS maintenance_records_type_check;

ALTER TABLE public.maintenance_records
  ALTER COLUMN mileage DROP NOT NULL;

ALTER TABLE public.maintenance_records
  ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE public.fuel_records
  ALTER COLUMN mileage DROP NOT NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'fuel_records'
      AND column_name = 'quantity'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'fuel_records'
      AND column_name = 'liters'
  ) THEN
    ALTER TABLE public.fuel_records RENAME COLUMN quantity TO liters;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'documents'
      AND column_name = 'name'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'documents'
      AND column_name = 'title'
  ) THEN
    ALTER TABLE public.documents RENAME COLUMN name TO title;
  END IF;
END $$;
