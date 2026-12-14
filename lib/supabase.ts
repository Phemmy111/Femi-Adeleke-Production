import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mivhksxqrfirxfemhkwj.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pdmhrc3hxcmZpcnhmZW1oa3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDI1NzUsImV4cCI6MjExMTk3ODU3NX0.TSq4o6ZomxAeJfqeX9fr-EUfLmXZVGuhIDl8B49_N8c'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pdmhrc3hxcmZpcnhmZW1oa3dqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjQwMjU3NSwiZXhwIjoyMTExOTc4NTc1fQ.kfhjtat25Kj7I2lz1zHoS62uYH-SCzixSgIkUsWCeto'

console.log('Supabase client init:', {
  url: supabaseUrl,
  usingEnvVars: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
  serviceKey: supabaseServiceKey ? 'SET' : 'MISSING',
})

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})
