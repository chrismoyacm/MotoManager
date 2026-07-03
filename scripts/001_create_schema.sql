-- MotoManager SaaS Database Schema

-- Profiles table (auto-created on signup via trigger)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Auto-create profile trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Motorcycles table
CREATE TABLE IF NOT EXISTS public.motorcycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  plate TEXT,
  mileage INTEGER NOT NULL DEFAULT 0,
  photo_url TEXT,
  purchase_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.motorcycles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "motorcycles_select_own" ON public.motorcycles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "motorcycles_insert_own" ON public.motorcycles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "motorcycles_update_own" ON public.motorcycles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "motorcycles_delete_own" ON public.motorcycles FOR DELETE USING (auth.uid() = user_id);

-- Maintenance records table
CREATE TABLE IF NOT EXISTS public.maintenance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  motorcycle_id UUID NOT NULL REFERENCES public.motorcycles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  custom_type TEXT,
  description TEXT,
  date DATE NOT NULL,
  mileage INTEGER,
  cost DECIMAL(10,2) NOT NULL DEFAULT 0,
  notes TEXT,
  next_date DATE,
  next_mileage INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.maintenance_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "maintenance_select_own" ON public.maintenance_records FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "maintenance_insert_own" ON public.maintenance_records FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "maintenance_update_own" ON public.maintenance_records FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "maintenance_delete_own" ON public.maintenance_records FOR DELETE USING (auth.uid() = user_id);

-- Fuel records table
CREATE TABLE IF NOT EXISTS public.fuel_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  motorcycle_id UUID NOT NULL REFERENCES public.motorcycles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  liters DECIMAL(10,3) NOT NULL,
  price_per_unit DECIMAL(10,3) NOT NULL,
  total_cost DECIMAL(10,2) NOT NULL,
  mileage INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.fuel_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fuel_select_own" ON public.fuel_records FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "fuel_insert_own" ON public.fuel_records FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "fuel_update_own" ON public.fuel_records FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "fuel_delete_own" ON public.fuel_records FOR DELETE USING (auth.uid() = user_id);

-- Documents table
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  motorcycle_id UUID NOT NULL REFERENCES public.motorcycles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('insurance', 'license', 'registration', 'other')),
  title TEXT NOT NULL,
  expiry_date DATE NOT NULL,
  reminder_days INTEGER NOT NULL DEFAULT 15 CHECK (reminder_days IN (7, 15, 30)),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "documents_select_own" ON public.documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "documents_insert_own" ON public.documents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "documents_update_own" ON public.documents FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "documents_delete_own" ON public.documents FOR DELETE USING (auth.uid() = user_id);
