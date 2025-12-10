CREATE EXTENSION IF NOT EXISTS "pg_graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "plpgsql";
CREATE EXTENSION IF NOT EXISTS "supabase_vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: ingredients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ingredients (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cosing_ref_no text,
    inci_name text NOT NULL,
    function text,
    description text,
    cas_no text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: product_catalog; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_catalog (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    brand text NOT NULL,
    category text NOT NULL,
    barcode text,
    ingredients text[],
    image_url text,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: product_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_history (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    action_type text NOT NULL,
    purchase_date date,
    expiry_date date,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT product_history_action_type_check CHECK ((action_type = ANY (ARRAY['created'::text, 'refilled'::text, 'updated'::text, 'archived'::text])))
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    email text NOT NULL,
    full_name text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: routine_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.routine_history (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    routine_id uuid NOT NULL,
    name text NOT NULL,
    time_of_day text NOT NULL,
    product_ids text[] DEFAULT '{}'::text[] NOT NULL,
    snapshot_date date DEFAULT CURRENT_DATE NOT NULL,
    notes text
);


--
-- Name: routines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.routines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name text NOT NULL,
    time_of_day text NOT NULL,
    product_ids text[] DEFAULT '{}'::text[] NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT routines_time_of_day_check CHECK ((time_of_day = ANY (ARRAY['AM'::text, 'PM'::text])))
);


--
-- Name: skin_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.skin_profiles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    skin_type text,
    location text,
    concerns text[],
    latest_analysis jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: user_inventory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_inventory (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name text NOT NULL,
    brand text NOT NULL,
    category text NOT NULL,
    purchase_date date NOT NULL,
    expiry_date date NOT NULL,
    ingredients text[] DEFAULT '{}'::text[] NOT NULL,
    open_date date,
    pao integer,
    notes text,
    image_url text,
    rating integer,
    refill_count integer DEFAULT 0 NOT NULL,
    is_archived boolean DEFAULT false NOT NULL,
    is_wishlist boolean DEFAULT false NOT NULL,
    barcode text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    catalog_id uuid,
    CONSTRAINT products_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- Name: ingredients ingredients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ingredients
    ADD CONSTRAINT ingredients_pkey PRIMARY KEY (id);


--
-- Name: product_catalog product_catalog_barcode_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_catalog
    ADD CONSTRAINT product_catalog_barcode_key UNIQUE (barcode);


--
-- Name: product_catalog product_catalog_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_catalog
    ADD CONSTRAINT product_catalog_pkey PRIMARY KEY (id);


--
-- Name: product_history product_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_pkey PRIMARY KEY (id);


--
-- Name: user_inventory products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_inventory
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: routine_history routine_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routine_history
    ADD CONSTRAINT routine_history_pkey PRIMARY KEY (id);


--
-- Name: routines routines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routines
    ADD CONSTRAINT routines_pkey PRIMARY KEY (id);


--
-- Name: skin_profiles skin_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skin_profiles
    ADD CONSTRAINT skin_profiles_pkey PRIMARY KEY (id);


--
-- Name: skin_profiles skin_profiles_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skin_profiles
    ADD CONSTRAINT skin_profiles_user_id_key UNIQUE (user_id);


--
-- Name: idx_ingredients_function; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ingredients_function ON public.ingredients USING btree (function);


--
-- Name: idx_ingredients_inci_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ingredients_inci_name ON public.ingredients USING gin (inci_name public.gin_trgm_ops);


--
-- Name: idx_product_catalog_barcode; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_catalog_barcode ON public.product_catalog USING btree (barcode) WHERE (barcode IS NOT NULL);


--
-- Name: idx_product_history_product_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_history_product_id ON public.product_history USING btree (product_id);


--
-- Name: idx_product_history_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_history_user_id ON public.product_history USING btree (user_id);


--
-- Name: idx_products_barcode; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_barcode ON public.user_inventory USING btree (barcode);


--
-- Name: idx_products_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_user_id ON public.user_inventory USING btree (user_id);


--
-- Name: idx_routine_history_routine_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_routine_history_routine_id ON public.routine_history USING btree (routine_id);


--
-- Name: idx_routine_history_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_routine_history_user_id ON public.routine_history USING btree (user_id);


--
-- Name: idx_routines_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_routines_user_id ON public.routines USING btree (user_id);


--
-- Name: product_catalog product_catalog_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER product_catalog_updated_at BEFORE UPDATE ON public.product_catalog FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: product_catalog update_product_catalog_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_product_catalog_updated_at BEFORE UPDATE ON public.product_catalog FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: user_inventory update_products_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.user_inventory FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: profiles update_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: routines update_routines_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_routines_updated_at BEFORE UPDATE ON public.routines FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: skin_profiles update_skin_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_skin_profiles_updated_at BEFORE UPDATE ON public.skin_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: product_history product_history_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.user_inventory(id) ON DELETE CASCADE;


--
-- Name: product_history product_history_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: user_inventory products_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_inventory
    ADD CONSTRAINT products_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: routine_history routine_history_routine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routine_history
    ADD CONSTRAINT routine_history_routine_id_fkey FOREIGN KEY (routine_id) REFERENCES public.routines(id) ON DELETE CASCADE;


--
-- Name: routine_history routine_history_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routine_history
    ADD CONSTRAINT routine_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: routines routines_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routines
    ADD CONSTRAINT routines_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: skin_profiles skin_profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skin_profiles
    ADD CONSTRAINT skin_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: user_inventory user_inventory_catalog_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_inventory
    ADD CONSTRAINT user_inventory_catalog_id_fkey FOREIGN KEY (catalog_id) REFERENCES public.product_catalog(id) ON DELETE SET NULL;


--
-- Name: ingredients Anyone can view ingredients; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view ingredients" ON public.ingredients FOR SELECT USING (true);


--
-- Name: product_catalog Anyone can view product catalog; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view product catalog" ON public.product_catalog FOR SELECT USING (true);


--
-- Name: user_inventory Users can delete their own products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own products" ON public.user_inventory FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: routines Users can delete their own routines; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own routines" ON public.routines FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: skin_profiles Users can delete their own skin profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own skin profile" ON public.skin_profiles FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: product_history Users can insert their own product history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own product history" ON public.product_history FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: user_inventory Users can insert their own products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own products" ON public.user_inventory FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: routine_history Users can insert their own routine history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own routine history" ON public.routine_history FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: routines Users can insert their own routines; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own routines" ON public.routines FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: skin_profiles Users can insert their own skin profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own skin profile" ON public.skin_profiles FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: profiles Users can update own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING ((auth.uid() = id));


--
-- Name: user_inventory Users can update their own products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own products" ON public.user_inventory FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: routines Users can update their own routines; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own routines" ON public.routines FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: skin_profiles Users can update their own skin profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own skin profile" ON public.skin_profiles FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: profiles Users can view own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING ((auth.uid() = id));


--
-- Name: product_history Users can view their own product history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own product history" ON public.product_history FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: user_inventory Users can view their own products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own products" ON public.user_inventory FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: routine_history Users can view their own routine history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own routine history" ON public.routine_history FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: routines Users can view their own routines; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own routines" ON public.routines FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: skin_profiles Users can view their own skin profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own skin profile" ON public.skin_profiles FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: ingredients; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ingredients ENABLE ROW LEVEL SECURITY;

--
-- Name: product_catalog; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_catalog ENABLE ROW LEVEL SECURITY;

--
-- Name: product_history; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_history ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: routine_history; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.routine_history ENABLE ROW LEVEL SECURITY;

--
-- Name: routines; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.routines ENABLE ROW LEVEL SECURITY;

--
-- Name: skin_profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.skin_profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: user_inventory; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_inventory ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


