import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('Supabase client init:', {
  url: supabaseUrl ? 'SET' : 'MISSING',
  urlValue: supabaseUrl,
  anonKey: supabaseAnonKey ? 'SET' : 'MISSING',
  anonKeyLength: supabaseAnonKey?.length,
  serviceKey: supabaseServiceKey ? 'SET' : 'MISSING',
  envKeys: Object.keys(process.env).filter(k => k.includes('SUPABASE'))
})

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing required Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const supabaseAdmin = supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null
