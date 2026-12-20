import { createClient } from '@supabase/supabase-js'

export const OWNER_EMAIL = import.meta.env.VITE_OWNER_EMAIL
export const db = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
