ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone_required boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ALTER COLUMN phone_required SET DEFAULT true;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, display_name, phone, phone_required)
  VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'display_name', ''), NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), split_part(COALESCE(NEW.email, 'Operador'), '@', 1)),
    NULLIF(NEW.raw_user_meta_data ->> 'phone', ''), true)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$function$;

ALTER TABLE public.simulations ADD COLUMN IF NOT EXISTS short text NOT NULL DEFAULT 'PF';
ALTER TABLE public.simulations ADD COLUMN IF NOT EXISTS image_key text NOT NULL DEFAULT 'command';
ALTER TABLE public.simulations ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0;
ALTER TABLE public.medals ADD COLUMN IF NOT EXISTS insignia text NOT NULL DEFAULT 'shield';

GRANT SELECT ON public.simulations TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.simulations TO authenticated;
CREATE POLICY "Admins manage simulations" ON public.simulations FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
GRANT SELECT ON public.medals TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.medals TO authenticated;
CREATE POLICY "Admins manage medals" ON public.medals FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.shop_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Equipamento',
  description text NOT NULL DEFAULT '',
  price_cents integer NOT NULL DEFAULT 0,
  image_path text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.shop_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.shop_products TO authenticated;
GRANT ALL ON public.shop_products TO service_role;
ALTER TABLE public.shop_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active products are public" ON public.shop_products FOR SELECT USING (is_active OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage products" ON public.shop_products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE POLICY "Admins upload shop covers" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='covers' AND (storage.foldername(name))[1] IN ('shop','simulations') AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update shop covers" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id='covers' AND (storage.foldername(name))[1] IN ('shop','simulations') AND public.has_role(auth.uid(),'admin'));