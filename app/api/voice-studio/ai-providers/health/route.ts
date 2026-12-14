import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    const { providerId } = await request.json()

    if (!providerId) {
      return NextResponse.json({ error: 'Provider ID required' }, { status: 400 })
    }

    // Get provider details
    const { data: provider, error: providerError } = await supabase
      .from('voice_ai_providers')
      .select('*')
      .eq('id', providerId)
      .single()

    if (providerError || !provider) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 })
    }

    // Perform health check based on provider type
    const startTime = Date.now()
    let isHealthy = false

    try {
      switch (provider.provider_type) {
        case 'groq':
          isHealthy = await checkGroqHealth(provider)
          break
        case 'openrouter':
          isHealthy = await checkOpenRouterHealth(provider)
          break
        case 'google_gemini':
          isHealthy = await checkGeminiHealth(provider)
          break
        case 'openai':
          isHealthy = await checkOpenAIHealth(provider)
          break
        case 'self_hosted':
        case 'custom':
          isHealthy = await checkCustomHealth(provider)
          break
        default:
          isHealthy = false
      }
    } catch (error) {
      console.error('Health check error:', error)
      isHealthy = false
    }

    const latency = Date.now() - startTime

    // Update provider health status
    const { error: updateError } = await supabase
      .from('voice_ai_providers')
      .update({
        health_status: isHealthy ? 'healthy' : 'unhealthy',
        last_health_check: new Date().toISOString(),
        last_latency_ms: latency,
      })
      .eq('id', providerId)

    if (updateError) {
      console.error('Error updating health status:', updateError)
    }

    return NextResponse.json({
      success: true,
      healthy: isHealthy,
      latency,
    })
  } catch (error) {
    console.error('Health check error:', error)
    return NextResponse.json({ error: 'Health check failed' }, { status: 500 })
  }
}

async function checkGroqHealth(provider: any): Promise<boolean> {
  const response = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { 'Authorization': `Bearer ${provider.api_key}` },
    signal: AbortSignal.timeout(provider.request_timeout_ms || 10000),
  })
  return response.ok
}

async function checkOpenRouterHealth(provider: any): Promise<boolean> {
  const response = await fetch('https://openrouter.ai/api/v1/models', {
    headers: { 'Authorization': `Bearer ${provider.api_key}` },
    signal: AbortSignal.timeout(provider.request_timeout_ms || 10000),
  })
  return response.ok
}

async function checkGeminiHealth(provider: any): Promise<boolean> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${provider.api_key}`,
    { signal: AbortSignal.timeout(provider.request_timeout_ms || 10000) }
  )
  return response.ok
}

async function checkOpenAIHealth(provider: any): Promise<boolean> {
  const response = await fetch('https://api.openai.com/v1/models', {
    headers: { 'Authorization': `Bearer ${provider.api_key}` },
    signal: AbortSignal.timeout(provider.request_timeout_ms || 10000),
  })
  return response.ok
}

async function checkCustomHealth(provider: any): Promise<boolean> {
  if (!provider.base_url) return false

  const response = await fetch(`${provider.base_url}/models`, {
    headers: { 'Authorization': `Bearer ${provider.api_key}` },
    signal: AbortSignal.timeout(provider.request_timeout_ms || 10000),
  })
  return response.ok
}
