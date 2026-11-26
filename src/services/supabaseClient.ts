import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://jsbozebeaqutsfjoqupm.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpzYm96ZWJlYXF1dHNmam9xdXBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODkwMDAwMDB9.placeholder_key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
