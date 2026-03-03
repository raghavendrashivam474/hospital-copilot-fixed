import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xhiguwtclhowdgslnbis.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhoaWd1d3RjbGhvd2Rnc2xuYmlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzODYwMjQsImV4cCI6MjA4Nzk2MjAyNH0.hu6hFlER7ohr7D-RcStHC-r8bI6ZFagHONzhmacZ2tQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);