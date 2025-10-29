import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ajqtarioqbodfygkrfts.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFqcXRhcmlvcWJvZGZ5Z2tyZnRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4NDYwNTAsImV4cCI6MjA3NjQyMjA1MH0.LxiyO8MRUcKsuGehTbyptRAu9CHS8m5N4F8Y2rZV5TI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);