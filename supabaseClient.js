import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rehhxhnwiufteqaxetfn.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJlaGh4aG53aXVmdGVxYXhldGZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwMTk5ODksImV4cCI6MjA5MTU5NTk4OX0.mTvLAhTbl9b_r-7OQ1zzL7fIjcm78ggAdExfDL6OJKg'


export const supabase = createClient(supabaseUrl, supabaseKey);