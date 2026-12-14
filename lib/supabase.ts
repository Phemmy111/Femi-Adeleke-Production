import { createClient } from '@supabase/supabase-js'

// TEMPORARY HARDCODE - TODO: Remove after fixing env var issue
const supabaseUrl = 'https://mivhksxqrfirxfemhkwj.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pdmhrc3hxcmZpcnhmZW1oa3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDI1NzUsImV4cCI6MjExMTk3ODU3NX0.TSq4o6ZomxAeJfqeX9fr-EUfLmXZVGuhIDl8B49_N8c'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pdmhrc3hxcmZpcnhmZW1oa3dqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjQwMjU3NSwiZXhwIjoyMTExOTc4NTc1fQ.kfhjtat25Kj7I2lz1zHoS62uYH-SCzixSgIkUsWCeto'

console.log('Supabase client init:', {
  url: supabaseUrl,
  anonKey: supabaseAnonKey?.substring(0, 20) + '...',
  serviceKey: supabaseServiceKey ? 'SET' : 'MISSING',
})

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})
