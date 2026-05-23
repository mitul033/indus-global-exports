-- Indus Global Exports - PostgreSQL Database Schema
-- Run this script inside your Supabase SQL Editor to provision the inquiries table

-- Create inquiries table
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    product_interest VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Note: Because our Node.js server connects using the high-privilege `service_role` key,
-- it bypasses RLS rules automatically, which is secure for server-side private operations.
--
-- If you ever want to allow direct client-side insertions via the Supabase JS client in the future,
-- you can enable the following insert policy by uncommenting it:
-- CREATE POLICY "Allow anonymous insertions" ON public.inquiries FOR INSERT WITH CHECK (true);

-- Create a index on email and created_at to support potential admin searches/sorting in the future
CREATE INDEX IF NOT EXISTS idx_inquiries_email ON public.inquiries(email);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries(created_at);
