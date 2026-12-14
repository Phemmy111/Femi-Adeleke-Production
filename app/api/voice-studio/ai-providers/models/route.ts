import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const { providerType, apiKey, baseUrl } = await request.json()

    if (!providerType || !apiKey) {
      return NextResponse.json({ error: 'Provider type and API key required' }, { status: 400 })
    }

    let models: string[] = []

    switch (providerType) {
      case 'groq':
        models = await fetchGroqModels(apiKey)
        break
      case 'openrouter':
        models = await fetchOpenRouterModels(apiKey)
        break
      case 'google_gemini':
        models = await fetchGeminiModels(apiKey)
        break
      case 'openai':
        models = await fetchOpenAIModels(apiKey)
        break
      case 'self_hosted':
      case 'custom':
        if (!baseUrl) {
          return NextResponse.json({ error: 'Base URL required for custom providers' }, { status: 400 })
        }
        models = await fetchCustomModels(apiKey, baseUrl)
        break
      default:
        return NextResponse.json({ error: 'Unknown provider type' }, { status: 400 })
    }

    return NextResponse.json({ models })
  } catch (error) {
    console.error('Error fetching models:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch models' },
      { status: 500 }
    )
  }
}

async function fetchGroqModels(apiKey: string): Promise<string[]> {
  const response = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { 'Authorization': `Bearer ${apiKey}` },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch Groq models')
  }

  const data = await response.json()
  return data.data?.map((m: any) => m.id) || []
}

async function fetchOpenRouterModels(apiKey: string): Promise<string[]> {
  const response = await fetch('https://openrouter.ai/api/v1/models', {
    headers: { 'Authorization': `Bearer ${apiKey}` },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch OpenRouter models')
  }

  const data = await response.json()
  return data.data?.map((m: any) => m.id) || []
}

async function fetchGeminiModels(apiKey: string): Promise<string[]> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch Gemini models')
  }

  const data = await response.json()
  return data.models?.map((m: any) => m.name.replace('models/', '')) || []
}

async function fetchOpenAIModels(apiKey: string): Promise<string[]> {
  const response = await fetch('https://api.openai.com/v1/models', {
    headers: { 'Authorization': `Bearer ${apiKey}` },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch OpenAI models')
  }

  const data = await response.json()
  return data.data?.map((m: any) => m.id) || []
}

async function fetchCustomModels(apiKey: string, baseUrl: string): Promise<string[]> {
  const response = await fetch(`${baseUrl}/models`, {
    headers: { 'Authorization': `Bearer ${apiKey}` },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch custom provider models')
  }

  const data = await response.json()
  return data.data?.map((m: any) => m.id) || []
}
