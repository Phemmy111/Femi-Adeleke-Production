import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Initialize Supabase client with service role for admin operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// AI Provider configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const GROQ_API_KEY = process.env.GROQ_API_KEY

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const action = formData.get('action') as string // 'analyze', 'import', or 'analyze-ai'
    const useAI = formData.get('useAI') === 'true'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Read file content
    let text: string
    if (file.name.endsWith('.docx')) {
      // For .docx files, we need to extract text
      // For now, we'll skip .docx and ask for .txt
      return NextResponse.json(
        { error: 'Please save .docx files as .txt format before uploading. The current parser works with plain text files.' },
        { status: 400 }
      )
    } else {
      text = await file.text()
    }

    let analysis: any

    if (useAI || action === 'analyze-ai') {
      // Use AI for analysis
      try {
        analysis = await analyzeWithAI(text)
      } catch (aiError) {
        console.error('AI analysis failed, falling back to manual parser:', aiError)
        analysis = parseScript(text)
        analysis.aiUsed = false
        analysis.aiError = aiError instanceof Error ? aiError.message : 'AI analysis failed'
      }
    } else {
      // Use manual parser
      analysis = parseScript(text)
      analysis.aiUsed = false

      // If manual parser didn't extract much data, try AI as fallback
      if (!analysis.production || analysis.dialogueLines.length < 5) {
        console.log('Manual parser extracted limited data, trying AI as fallback')
        try {
          const aiAnalysis = await analyzeWithAI(text)
          analysis = { ...aiAnalysis, manualParserFallback: true }
        } catch (aiError) {
          console.error('AI fallback also failed:', aiError)
          analysis.aiError = aiError instanceof Error ? aiError.message : 'AI fallback failed'
        }
      }
    }

    // If action is 'import', also save to database
    if (action === 'import') {
      const importResult = await importToDatabase(analysis)
      return NextResponse.json({ ...analysis, importResult })
    }

    return NextResponse.json(analysis)
  } catch (error) {
    console.error('Script analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze script' },
      { status: 500 }
    )
  }
}

async function importToDatabase(analysis: any) {
  const result = {
    production: null,
    episodes: [],
    characters: [],
    dialogueLines: [],
    errors: [] as string[],
  }

  try {
    // Create or get production
    let productionId: string | null = null
    if (analysis.production) {
      const { data: existingProd, error: prodError } = await supabase
        .from('voice_productions')
        .select('id')
        .eq('title', analysis.production)
        .single()

      if (existingProd) {
        productionId = existingProd.id
      } else if (prodError && prodError.code === 'PGRST116') {
        // Not found, create new
        const { data: newProd, error: createProdError } = await supabase
          .from('voice_productions')
          .insert({ title: analysis.production, description: 'Imported from script analysis' })
          .select('id')
          .single()

        if (newProd) {
          productionId = newProd.id
        } else {
          result.errors.push(`Failed to create production: ${createProdError?.message}`)
        }
      } else {
        result.errors.push(`Production check error: ${prodError?.message}`)
      }
    }

    if (!productionId) {
      result.errors.push('Could not create or find production')
      return result
    }

    result.production = { id: productionId, title: analysis.production }

    // Create or get characters
    const characterMap = new Map<string, string>()
    for (const char of analysis.characters) {
      const { data: existingChar, error: charError } = await supabase
        .from('voice_characters')
        .select('id')
        .eq('name', char.name)
        .eq('production_id', productionId)
        .single()

      if (existingChar) {
        characterMap.set(char.name, existingChar.id)
        result.characters.push({ id: existingChar.id, name: char.name, isNew: false })
      } else if (charError && charError.code === 'PGRST116') {
        const { data: newChar, error: createCharError } = await supabase
          .from('voice_characters')
          .insert({
            name: char.name,
            production_id: productionId,
            description: `Character from ${analysis.production}`,
          })
          .select('id')
          .single()

        if (newChar) {
          characterMap.set(char.name, newChar.id)
          result.characters.push({ id: newChar.id, name: char.name, isNew: true })
        } else {
          result.errors.push(`Failed to create character ${char.name}: ${createCharError?.message}`)
        }
      }
    }

    // Create episodes and scenes
    for (const ep of analysis.episodes) {
      const { data: existingEp, error: epError } = await supabase
        .from('voice_episodes')
        .select('id')
        .eq('production_id', productionId)
        .eq('episode_number', ep.number)
        .single()

      let episodeId: string | null = null

      if (existingEp) {
        episodeId = existingEp.id
      } else if (epError && epError.code === 'PGRST116') {
        const { data: newEp, error: createEpError } = await supabase
          .from('voice_episodes')
          .insert({
            production_id: productionId,
            episode_number: ep.number,
            title: ep.title,
          })
          .select('id')
          .single()

        if (newEp) {
          episodeId = newEp.id
        } else {
          result.errors.push(`Failed to create episode ${ep.number}: ${createEpError?.message}`)
          continue
        }
      } else {
        result.errors.push(`Episode check error: ${epError?.message}`)
        continue
      }

      result.episodes.push({ id: episodeId, number: ep.number, title: ep.title })

      // Create dialogue lines
      for (const dialogue of analysis.dialogueLines) {
        if (dialogue.episode !== ep.number) continue

        const characterId = characterMap.get(dialogue.character)
        if (!characterId) {
          result.errors.push(`Character not found for dialogue: ${dialogue.character}`)
          continue
        }

        // Get or create scene
        let sceneId: string | null = null
        if (dialogue.scene) {
          const { data: existingScene, error: sceneError } = await supabase
            .from('voice_scenes')
            .select('id')
            .eq('episode_id', episodeId)
            .eq('scene_number', dialogue.scene)
            .single()

          if (existingScene) {
            sceneId = existingScene.id
          } else if (sceneError && sceneError.code === 'PGRST116') {
            const { data: newScene, error: createSceneError } = await supabase
              .from('voice_scenes')
              .insert({
                episode_id: episodeId,
                scene_number: dialogue.scene,
                title: `Scene ${dialogue.scene}`,
              })
              .select('id')
              .single()

            if (newScene) {
              sceneId = newScene.id
            } else {
              result.errors.push(`Failed to create scene ${dialogue.scene}: ${createSceneError?.message}`)
            }
          }
        }

        if (!sceneId) {
          result.errors.push(`Scene not found for dialogue line`)
          continue
        }

        // Create dialogue line
        const { data: newDialogue, error: createDialogueError } = await supabase
          .from('voice_dialogue_lines')
          .insert({
            scene_id: sceneId,
            character_id: characterId,
            yoruba_dialogue: dialogue.yoruba,
            english_dialogue: dialogue.english,
            line_number: dialogue.lineNumber || 0,
          })
          .select('id')
          .single()

        if (newDialogue) {
          result.dialogueLines.push({ id: newDialogue.id, character: dialogue.character })
        } else {
          result.errors.push(`Failed to create dialogue line: ${createDialogueError?.message}`)
        }
      }
    }

    return result
  } catch (error) {
    console.error('Import error:', error)
    result.errors.push(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    return result
  }
}

function parseScript(text: string) {
  const lines = text.split('\n')
  const result: any = {
    production: null,
    episodes: [],
    characters: [],
    dialogueLines: [],
  }

  let currentEpisode: any = null
  let currentScene: any = null
  let currentCharacter: string | null = null
  let currentDialogue: any = null
  const characterSet = new Set<string>()

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()

    // Skip empty lines
    if (!line) continue

    // Extract production title (first all-caps line with parentheses)
    if (!result.production && line.match(/^[A-Z\s]+\([A-Z\s]+\)$/)) {
      result.production = line
      continue
    }

    // Extract episode (EPISODE 1 THE NIGHT OF BLOOD or EPISODE 1: THE NIGHT OF BLOOD)
    const episodeMatch = line.match(/^EPISODE\s+(\d+)\s*[:—]?\s*(.+)$/i)
    if (episodeMatch) {
      if (currentEpisode) {
        result.episodes.push(currentEpisode)
      }
      currentEpisode = {
        number: parseInt(episodeMatch[1]),
        title: episodeMatch[2].trim(),
        scenes: 0,
        dialogueLines: 0,
      }
      currentScene = null
      continue
    }

    // Extract scene (SCENE 1 — A KINGDOM UNDER A WISE KING)
    const sceneMatch = line.match(/^SCENE\s+(\d+)\s*[—–-]\s*(.+)$/i)
    if (sceneMatch) {
      currentScene = {
        number: parseInt(sceneMatch[1]),
        title: sceneMatch[2].trim(),
        dialogueLines: 0,
      }
      if (currentEpisode) {
        currentEpisode.scenes++
      }
      continue
    }

    // Extract character name (all caps with Yoruba characters, reasonable length)
    // Must be followed by YORUBA or dialogue in next few lines
    const characterMatch = line.match(/^([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ\s]+)$/)
    if (characterMatch && line.length > 2 && line.length < 40) {
      const charName = characterMatch[1].trim()

      // Check if this is likely a character name by looking ahead
      let isCharacter = false
      for (let j = 1; j <= 3 && i + j < lines.length; j++) {
        const nextLine = lines[i + j].trim()
        if (nextLine.startsWith('YORUBA:') || nextLine.startsWith('ENGLISH INTERPRETATION:')) {
          isCharacter = true
          break
        }
      }

      if (isCharacter) {
        currentCharacter = charName
        if (!characterSet.has(charName)) {
          characterSet.add(charName)
          result.characters.push({ name: charName, isNew: true })
        }
        currentDialogue = {
          character: charName,
          yoruba: '',
          english: '',
          scene: currentScene?.number || null,
          episode: currentEpisode?.number || null,
          lineNumber: result.dialogueLines.length + 1,
        }
        continue
      }
    }

    // Extract Yoruba dialogue
    if (line.startsWith('YORUBA:')) {
      if (currentDialogue) {
        currentDialogue.yoruba = line.replace(/^YORUBA:\s*/, '').trim()
      }
      continue
    }

    // Extract English interpretation
    if (line.startsWith('ENGLISH INTERPRETATION:')) {
      if (currentDialogue) {
        currentDialogue.english = line.replace(/^ENGLISH INTERPRETATION:\s*/, '').trim()
        // Save dialogue line
        result.dialogueLines.push({ ...currentDialogue })
        if (currentEpisode) {
          currentEpisode.dialogueLines++
        }
        if (currentScene) {
          currentScene.dialogueLines++
        }
        currentDialogue = null
        currentCharacter = null
      }
      continue
    }

    // Handle multi-line Yoruba or English (if not labeled)
    if (currentCharacter && currentDialogue) {
      if (!currentDialogue.yoruba && !line.startsWith('ENGLISH') && !line.startsWith('YORUBA')) {
        currentDialogue.yoruba = line
      } else if (currentDialogue.yoruba && !currentDialogue.english && !line.startsWith('ENGLISH') && !line.startsWith('YORUBA')) {
        currentDialogue.english = line
        result.dialogueLines.push({ ...currentDialogue })
        if (currentEpisode) {
          currentEpisode.dialogueLines++
        }
        if (currentScene) {
          currentScene.dialogueLines++
        }
        currentDialogue = null
        currentCharacter = null
      }
    }
  }

  // Add last episode if exists
  if (currentEpisode) {
    result.episodes.push(currentEpisode)
  }

  return result
}

// AI-powered script analysis using multiple providers
async function analyzeWithAI(text: string, provider: string = 'auto'): Promise<any> {
  const prompt = `Analyze this film script and extract the following information in JSON format:
{
  "production": "Title of the production",
  "episodes": [
    {
      "number": 1,
      "title": "Episode title",
      "scenes": number of scenes,
      "dialogueLines": number of dialogue lines
    }
  ],
  "characters": [
    {
      "name": "Character name",
      "isNew": true
    }
  ],
  "dialogueLines": [
    {
      "character": "Character name",
      "yoruba": "Yoruba dialogue text",
      "english": "English interpretation",
      "scene": scene number,
      "episode": episode number,
      "lineNumber": line number in episode
    }
  ]
}

Important guidelines:
- Extract ALL characters who speak dialogue
- Extract ALL dialogue lines with both Yoruba and English text
- Match dialogue to the correct episode and scene
- Character names are in ALL CAPS
- Look for YORUBA: and ENGLISH INTERPRETATION: labels
- If format is different, still extract the dialogue pairs

Script content:
${text.substring(0, 15000)}`

  // Try providers in order
  const providers = provider === 'auto' 
    ? ['gemini', 'openrouter', 'groq'].filter(p => {
        const key = p === 'gemini' ? GEMINI_API_KEY : p === 'openrouter' ? OPENROUTER_API_KEY : GROQ_API_KEY
        return !!key
      })
    : [provider]

  for (const p of providers) {
    try {
      const result = await callAIProvider(p, prompt)
      if (result) {
        return { ...result, aiProvider: p, aiUsed: true }
      }
    } catch (error) {
      console.error(`AI provider ${p} failed:`, error)
      continue
    }
  }

  throw new Error('All AI providers failed')
}

async function callAIProvider(provider: string, prompt: string): Promise<any> {
  switch (provider) {
    case 'gemini':
      return await callGemini(prompt)
    case 'openrouter':
      return await callOpenRouter(prompt)
    case 'groq':
      return await callGroq(prompt)
    default:
      throw new Error(`Unknown AI provider: ${provider}`)
  }
}

async function callGemini(prompt: string): Promise<any> {
  if (!GEMINI_API_KEY) throw new Error('Gemini API key not configured')

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192,
        },
      }),
    }
  )

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Gemini API error')
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new Error('No response from Gemini')

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON found in Gemini response')

  return JSON.parse(jsonMatch[0])
}

async function callOpenRouter(prompt: string): Promise<any> {
  if (!OPENROUTER_API_KEY) throw new Error('OpenRouter API key not configured')

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'anthropic/claude-3-haiku',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 8192,
    }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'OpenRouter API error')
  }

  const text = data.choices?.[0]?.message?.content
  if (!text) throw new Error('No response from OpenRouter')

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON found in OpenRouter response')

  return JSON.parse(jsonMatch[0])
}

async function callGroq(prompt: string): Promise<any> {
  if (!GROQ_API_KEY) throw new Error('Groq API key not configured')

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 8192,
    }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Groq API error')
  }

  const text = data.choices?.[0]?.message?.content
  if (!text) throw new Error('No response from Groq')

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON found in Groq response response')

  return JSON.parse(jsonMatch[0])
}
