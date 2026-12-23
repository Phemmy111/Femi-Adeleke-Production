import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import mammoth from 'mammoth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Initialize Supabase client with service role for admin operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// AI Provider configuration - loaded from database
async function getActiveProviders() {
  const { data: providers, error } = await supabase
    .from('voice_ai_providers')
    .select('*')
    .eq('is_active', true)
    .order('priority', { ascending: true })

  if (error) {
    console.error('Error loading AI providers:', error)
    return []
  }

  return providers || []
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const action = formData.get('action') as string // 'analyze', 'import', or 'analyze-ai'
    const useAI = formData.get('useAI') === 'true'
    const productionId = formData.get('productionId') as string | null
    const newProductionName = formData.get('newProductionName') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    console.log('Request received:', { action, useAI, fileName: file.name, fileSize: file.size })

    // Read file content with proper UTF-8 encoding
    let text: string
    const buffer = await file.arrayBuffer()
    console.log('File name:', file.name, 'Size:', file.size, 'bytes')

    try {
      if (file.name.endsWith('.docx')) {
        // Extract text from .docx using mammoth
        console.log('Extracting text from .docx file...')
        const result = await mammoth.extractRawText({ buffer: Buffer.from(buffer) })
        text = result.value
        console.log('Extracted .docx text length:', text.length)
        if (result.messages && result.messages.length > 0) {
          console.log('Mammoth messages:', result.messages)
        }
      } else {
        // Read as text file with UTF-8 encoding
        console.log('Reading as text file...')
        const decoder = new TextDecoder('utf-8')
        text = decoder.decode(buffer)
        console.log('Read text length:', text.length)
      }
    } catch (extractError) {
      console.error('File extraction error:', extractError)
      const errorDetails = extractError instanceof Error ? extractError.message : 'Unknown error'
      console.error('Error stack:', extractError instanceof Error ? extractError.stack : 'No stack')
      return NextResponse.json(
        { error: `Failed to extract text from ${file.name}: ${errorDetails}` },
        { status: 400 }
      )
    }

    if (!text || text.length === 0) {
      return NextResponse.json(
        { error: 'No text could be extracted from the file. The file may be empty or corrupted.' },
        { status: 400 }
      )
    }

    let analysis: any

    console.log('Starting analysis, useAI:', useAI, 'action:', action)

    if (useAI || action === 'analyze-ai') {
      // Use AI for analysis - no fallback, show error if it fails
      console.log('Using AI analysis...')
      analysis = await analyzeWithAI(text)
    } else {
      // Use manual parser - no truncation, full script
      console.log('Using manual parser, script length:', text.length)
      analysis = parseScript(text)
      analysis.aiUsed = false
      analysis.scriptTruncated = false
    }

    console.log('Analysis complete:', { characters: analysis.characters?.length, episodes: analysis.episodes?.length, dialogueLines: analysis.dialogueLines?.length })

    // If action is 'import', also save to database
    if (action === 'import') {
      const episodeId = formData.get('episodeId') as string
      const newEpisodeName = formData.get('newEpisodeName') as string
      const importResult = await importToDatabase(analysis, productionId, newProductionName, episodeId, newEpisodeName)
      return NextResponse.json({ ...analysis, importResult })
    }

    return NextResponse.json(analysis)
  } catch (error) {
    console.error('Script analysis error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error details:', errorMessage)
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack')
    return NextResponse.json(
      { error: `Failed to analyze script: ${errorMessage}` },
      { status: 500 }
    )
  }
}

async function importToDatabase(analysis: any, existingProductionId: string | null, newProductionName: string | null, existingEpisodeId: string | null, newEpisodeName: string | null) {
  const debugLog: string[] = []
  const log = (msg: string) => {
    console.log(msg)
    debugLog.push(msg)
  }

  log('Starting import with analysis:')
  log(`- Production: ${analysis.production}`)
  log(`- Characters: ${analysis.characters?.length}`)
  log(`- Dialogue lines: ${analysis.dialogueLines?.length}`)
  log(`- Episodes: ${analysis.episodes?.length}`)

  const result = {
    production: null,
    episodes: [],
    characters: [],
    dialogueLines: [],
    errors: [] as string[],
    debugLog: [] as string[],
    summary: {
      charactersCreated: 0,
      charactersReused: 0,
      dialogueLinesCreated: 0,
      dialogueLinesSkipped: 0,
    },
  }

  // Helper: normalize character name for case-insensitive comparison
  const normalizeName = (name: string) => name.toUpperCase().trim()

  // Helper: create dialogue signature for deduplication
  const createDialogueSignature = (dialogue: any) => {
    return `${normalizeName(dialogue.character)}_${dialogue.scene}_${dialogue.yoruba}_${dialogue.english}`.replace(/\s+/g, ' ')
  }

  try {
    // Create or get production
    let productionId: string | null = null

    // If user selected an existing production
    if (existingProductionId) {
      productionId = existingProductionId
      const { data: prod } = await supabase
        .from('voice_productions')
        .select('title')
        .eq('id', existingProductionId)
        .single()
      if (prod) {
        result.production = { id: productionId, title: prod.title }
      }
    }
    // If user entered a new production name
    else if (newProductionName) {
      const { data: newProd, error: createProdError } = await supabase
        .from('voice_productions')
        .insert({ title: newProductionName, description: 'Imported from script analysis' })
        .select('id')
        .single()

      if (newProd) {
        productionId = newProd.id
        result.production = { id: productionId, title: newProductionName }
      } else {
        result.errors.push(`Failed to create production: ${createProdError?.message}`)
      }
    }
    // Fallback to extracted production title
    else if (analysis.production) {
      const productionTitle = analysis.production
      const { data: existingProd, error: prodError } = await supabase
        .from('voice_productions')
        .select('id')
        .eq('title', productionTitle)
        .single()

      if (existingProd) {
        productionId = existingProd.id
      } else if (prodError && prodError.code === 'PGRST116') {
        const { data: newProd, error: createProdError } = await supabase
          .from('voice_productions')
          .insert({ title: productionTitle, description: 'Imported from script analysis' })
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
    // Last resort: create "Untitled Production"
    else {
      const { data: newProd, error: createProdError } = await supabase
        .from('voice_productions')
        .insert({ title: 'Untitled Production', description: 'Imported from script analysis' })
        .select('id')
        .single()

      if (newProd) {
        productionId = newProd.id
        result.production = { id: productionId, title: 'Untitled Production' }
      } else {
        result.errors.push(`Failed to create production: ${createProdError?.message}`)
      }
    }

    if (!productionId) {
      result.errors.push('Could not create or find production')
      return result
    }

    result.production = { id: productionId, title: analysis.production }

    // Fetch all existing characters for this production
    const { data: existingCharacters, error: fetchCharsError } = await supabase
      .from('voice_characters')
      .select('id, name')
      .eq('production_id', productionId)

    const existingCharMap = new Map<string, string>()
    if (existingCharacters) {
      for (const char of existingCharacters) {
        existingCharMap.set(normalizeName(char.name), char.id)
      }
    }

    // Create or get characters
    const characterMap = new Map<string, string>()
    console.log(`Importing ${analysis.characters.length} characters for production ${productionId}`)
    for (const char of analysis.characters) {
      const normalizedName = normalizeName(char.name)
      const existingCharId = existingCharMap.get(normalizedName)

      if (existingCharId) {
        characterMap.set(char.name, existingCharId)
        result.characters.push({ id: existingCharId, name: char.name, isNew: false })
        result.summary.charactersReused++
        log(`Character ${char.name} already exists (matched with ${normalizedName})`)
      } else {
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
          result.summary.charactersCreated++
          log(`Created character ${char.name} with ID ${newChar.id}`)
        } else {
          result.errors.push(`Failed to create character ${char.name}: ${createCharError?.message}`)
          log(`ERROR: Failed to create character ${char.name}: ${createCharError?.message}`)
        }
      }
    }
    log(`Character import complete. Total in result: ${result.characters.length}`)

    // Handle episode selection
    let targetEpisodeId: string | null = null

    // If user selected an existing episode
    if (existingEpisodeId) {
      targetEpisodeId = existingEpisodeId
      const { data: ep } = await supabase
        .from('voice_episodes')
        .select('episode_number, title')
        .eq('id', existingEpisodeId)
        .single()
      if (ep) {
        log(`Using existing episode: Episode ${ep.episode_number} - ${ep.title}`)
        result.episodes.push({ id: existingEpisodeId, number: ep.episode_number, title: ep.title })
      }
    }
    // If user entered a new episode name
    else if (newEpisodeName) {
      const nextEpisodeNumber = analysis.episodes?.[0]?.number || 1
      const { data: newEp, error: createEpError } = await supabase
        .from('voice_episodes')
        .insert({
          production_id: productionId,
          episode_number: nextEpisodeNumber,
          title: newEpisodeName,
        })
        .select('id')
        .single()

      if (newEp) {
        targetEpisodeId = newEp.id
        log(`Created new episode: Episode ${nextEpisodeNumber} - ${newEpisodeName}`)
        result.episodes.push({ id: newEp.id, number: nextEpisodeNumber, title: newEpisodeName })
      } else {
        result.errors.push(`Failed to create episode: ${createEpError?.message}`)
        log(`ERROR: Failed to create episode: ${createEpError?.message}`)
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

      // Fetch existing dialogue lines for this episode to prevent duplicates
      const { data: existingDialogues, error: fetchDialoguesError } = await supabase
        .from('voice_dialogue_lines')
        .select('id, yoruba_dialogue, english_interpretation, character_id, scene_id')
        .in('scene_id', await supabase
          .from('voice_scenes')
          .select('id')
          .eq('episode_id', episodeId)
          .then(({ data }) => data?.map(s => s.id) || []))

      const existingDialogueSignatures = new Set<string>()
      if (existingDialogues) {
        for (const d of existingDialogues) {
          const sig = `${d.character_id}_${d.scene_id}_${d.yoruba_dialogue}_${d.english_interpretation}`.replace(/\s+/g, ' ')
          existingDialogueSignatures.add(sig)
        }
      }

      log(`Episode ${ep.number}: ${existingDialogueSignatures.size} existing dialogues found`)

      // Create dialogue lines
      let dialogueCount = 0
      const episodeDialogues = analysis.dialogueLines.filter((d: any) => d.episode === ep.number)
      log(`Episode ${ep.number}: ${episodeDialogues.length} dialogues to process`)

      for (const dialogue of episodeDialogues) {
        // If scene is null, use scene 0 (prologue)
        const sceneNumber = dialogue.scene || 0
        log(`Processing dialogue for character: ${dialogue.character}, scene: ${sceneNumber}, yoruba: "${dialogue.yoruba?.substring(0, 30)}..."`)

        const characterId = characterMap.get(dialogue.character)
        if (!characterId) {
          result.errors.push(`Character not found for dialogue: ${dialogue.character}`)
          log(`ERROR: Character not found for dialogue: ${dialogue.character}`)
          continue
        }

        // Get or create scene
        let sceneId: string | null = null
        const { data: existingScene, error: sceneError } = await supabase
          .from('voice_scenes')
          .select('id')
          .eq('episode_id', episodeId)
          .eq('scene_number', sceneNumber)
          .single()

        log(`Scene lookup for episode ${ep.number} scene ${sceneNumber}: ${existingScene ? 'found' : 'not found'}`)

        if (existingScene) {
          sceneId = existingScene.id
        } else if (sceneError && sceneError.code === 'PGRST116') {
          const { data: newScene, error: createSceneError } = await supabase
            .from('voice_scenes')
            .insert({
              episode_id: episodeId,
              scene_number: sceneNumber,
              title: sceneNumber === 0 ? 'Prologue' : `Scene ${sceneNumber}`,
            })
            .select('id')
            .single()

          if (newScene) {
            sceneId = newScene.id
            log(`Created scene ${sceneNumber} for episode ${ep.number}`)
          } else {
            result.errors.push(`Failed to create scene ${sceneNumber}: ${createSceneError?.message}`)
            log(`ERROR: Failed to create scene ${sceneNumber}: ${createSceneError?.message}`)
          }
        } else {
          result.errors.push(`Scene check error for ${sceneNumber}: ${sceneError?.message}`)
          log(`ERROR: Scene check error for ${sceneNumber}: ${sceneError?.message}`)
        }

        if (!sceneId) {
          result.errors.push(`Scene not found for dialogue line (scene ${sceneNumber})`)
          log(`ERROR: Scene not found for dialogue line (scene ${sceneNumber})`)
          continue
        }

        // Check for duplicate dialogue
        const dialogueSignature = `${characterId}_${sceneId}_${dialogue.yoruba}_${dialogue.english}`.replace(/\s+/g, ' ')
        if (existingDialogueSignatures.has(dialogueSignature)) {
          result.summary.dialogueLinesSkipped++
          log(`Skipping duplicate dialogue for ${dialogue.character} - signature: ${dialogueSignature}`)
          continue
        }

        // Create dialogue line
        const { data: newDialogue, error: createDialogueError } = await supabase
          .from('voice_dialogue_lines')
          .insert({
            production_id: productionId,
            episode_id: episodeId,
            scene_id: sceneId,
            character_id: characterId,
            yoruba_dialogue: dialogue.yoruba,
            english_interpretation: dialogue.english,
          })
          .select('id')
          .single()

        if (newDialogue) {
          result.dialogueLines.push({ id: newDialogue.id, character: dialogue.character })
          existingDialogueSignatures.add(dialogueSignature)
          result.summary.dialogueLinesCreated++
          dialogueCount++
          log(`Created dialogue line for ${dialogue.character}`)
        } else {
          result.errors.push(`Failed to create dialogue line: ${createDialogueError?.message}`)
          log(`ERROR: Failed to create dialogue line: ${createDialogueError?.message}`)
        }
      }
      log(`Episode ${ep.number}: ${dialogueCount} dialogue lines created`)
    }

    // If user selected a specific episode, import all dialogues to that episode
    if (targetEpisodeId) {
      const episodeDialogues = analysis.dialogueLines
      log(`Importing ${episodeDialogues.length} dialogues to selected episode`)

      // Fetch existing dialogue lines for this episode to prevent duplicates
      const { data: existingDialogues, error: fetchDialoguesError } = await supabase
        .from('voice_dialogue_lines')
        .select('id, yoruba_dialogue, english_interpretation, character_id, scene_id')
        .in('scene_id', await supabase
          .from('voice_scenes')
          .select('id')
          .eq('episode_id', targetEpisodeId)
          .then(({ data }) => data?.map(s => s.id) || []))

      const existingDialogueSignatures = new Set<string>()
      if (existingDialogues) {
        for (const d of existingDialogues) {
          const sig = `${d.character_id}_${d.scene_id}_${d.yoruba_dialogue}_${d.english_interpretation}`.replace(/\s+/g, ' ')
          existingDialogueSignatures.add(sig)
        }
      }

      log(`Selected episode: ${existingDialogueSignatures.size} existing dialogues found`)

      let dialogueCount = 0
      for (const dialogue of episodeDialogues) {
        // If scene is null, use scene 0 (prologue)
        const sceneNumber = dialogue.scene || 0
        log(`Processing dialogue for character: ${dialogue.character}, scene: ${sceneNumber}`)

        const characterId = characterMap.get(dialogue.character)
        if (!characterId) {
          result.errors.push(`Character not found for dialogue: ${dialogue.character}`)
          log(`ERROR: Character not found for dialogue: ${dialogue.character}`)
          continue
        }

        // Get or create scene
        let sceneId: string | null = null
        const { data: existingScene, error: sceneError } = await supabase
          .from('voice_scenes')
          .select('id')
          .eq('episode_id', targetEpisodeId)
          .eq('scene_number', sceneNumber)
          .single()

        if (existingScene) {
          sceneId = existingScene.id
        } else if (sceneError && sceneError.code === 'PGRST116') {
          const { data: newScene, error: createSceneError } = await supabase
            .from('voice_scenes')
            .insert({
              episode_id: targetEpisodeId,
              scene_number: sceneNumber,
              title: sceneNumber === 0 ? 'Prologue' : `Scene ${sceneNumber}`,
            })
            .select('id')
            .single()

          if (newScene) {
            sceneId = newScene.id
            log(`Created scene ${sceneNumber} for selected episode`)
          } else {
            result.errors.push(`Failed to create scene ${sceneNumber}: ${createSceneError?.message}`)
            log(`ERROR: Failed to create scene ${sceneNumber}: ${createSceneError?.message}`)
          }
        } else {
          result.errors.push(`Scene check error for ${sceneNumber}: ${sceneError?.message}`)
          log(`ERROR: Scene check error for ${sceneNumber}: ${sceneError?.message}`)
        }

        if (!sceneId) {
          result.errors.push(`Scene not found for dialogue line (scene ${sceneNumber})`)
          log(`ERROR: Scene not found for dialogue line (scene ${sceneNumber})`)
          continue
        }

        // Check for duplicate dialogue
        const dialogueSignature = `${characterId}_${sceneId}_${dialogue.yoruba}_${dialogue.english}`.replace(/\s+/g, ' ')
        if (existingDialogueSignatures.has(dialogueSignature)) {
          result.summary.dialogueLinesSkipped++
          log(`Skipping duplicate dialogue for ${dialogue.character} - signature: ${dialogueSignature}`)
          continue
        }

        // Create dialogue line
        const { data: newDialogue, error: createDialogueError } = await supabase
          .from('voice_dialogue_lines')
          .insert({
            production_id: productionId,
            episode_id: episodeId,
            scene_id: sceneId,
            character_id: characterId,
            yoruba_dialogue: dialogue.yoruba,
            english_interpretation: dialogue.english,
          })
          .select('id')
          .single()

        if (newDialogue) {
          result.dialogueLines.push({ id: newDialogue.id, character: dialogue.character })
          existingDialogueSignatures.add(dialogueSignature)
          result.summary.dialogueLinesCreated++
          dialogueCount++
          log(`Created dialogue line for ${dialogue.character}`)
        } else {
          result.errors.push(`Failed to create dialogue line: ${createDialogueError?.message}`)
          log(`ERROR: Failed to create dialogue line: ${createDialogueError?.message}`)
        }
      }
      log(`Selected episode: ${dialogueCount} dialogue lines created`)
    }

    log(`Import complete. Summary:`, result.summary)
    log(`Total errors: ${result.errors.length}`)
    result.debugLog = debugLog
    console.log('Import result:', JSON.stringify(result, null, 2))
    return result
  } catch (error) {
    log(`ERROR: Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    result.errors.push(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    result.debugLog = debugLog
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

  // Blacklist of words and phrases that should not be treated as character names
  const blacklistedWords = [
    'THE', 'OF', 'ACTOR', 'DRAM', 'SCRIPT', 'NOTE', 'PRODUCED', 'VANITY',
    'SETTING', 'CUT', 'FADE', 'END', 'PROLOGUE', 'SCENE', 'EPISODE',
    'YORUBA', 'ENGLISH', 'INTERPRETATION', 'ACTOR', 'AND', 'PRODUCTION',
    'SCRIPT', 'COMPLETION', 'CHECK', 'SCENE', 'TRANSFORMATION',
    'NIGHT', 'BLOOD', 'KINGDOM', 'WISE', 'KING', 'PRIVATE', 'CONCERN',
    'AFFECTION', 'FATHER', 'CHIEFS', 'MEETING', 'SUMMONS', 'CONSULTATION',
    'LINE', 'SOLILOQUY', 'FAMILY', 'RESIDENCE', 'COUNCIL', 'CHAMBER',
    'COURTYARD', 'PALACE', 'MOURNING', 'NIGHT', 'DAY', 'YEAR',
    'TWO', 'ONE', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT',
    'NINE', 'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN',
    'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN', 'TWENTY',
    // Multi-word phrases
    'THE NIGHT OF BLOOD',
    'ACTOR S DRAMA SCRIPT',
    'SCRIPT NOTE',
    'END OF EPISODE',
    'ACTOR AND PRODUCTION NOTES',
    'SCRIPT COMPLETION CHECK',
  ]

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()

    // Skip empty lines
    if (!line) continue

    // Extract production title (first all-caps line with parentheses)
    if (!result.production && line.match(/^[A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ\s]+\([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ\s]+\)$/)) {
      result.production = line
      continue
    }

    // Also try to extract production from simple all-caps lines (first 5 lines)
    if (!result.production && i < 5 && line.match(/^[A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ\s]{3,}$/)) {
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

    // Also handle scene without dash (SCENE 1 A KINGDOM UNDER A WISE KING)
    const sceneMatch2 = line.match(/^SCENE\s+(\d+)\s+(.+)$/i)
    if (sceneMatch2 && !line.includes('—')) {
      currentScene = {
        number: parseInt(sceneMatch2[1]),
        title: sceneMatch2[2].trim(),
        dialogueLines: 0,
      }
      if (currentEpisode) {
        currentEpisode.scenes++
      }
      continue
    }

    // Extract character name (all caps with Yoruba characters and numbers, reasonable length)
    // Must be followed by YORUBA or dialogue in next few lines
    const characterMatch = line.match(/^([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ0-9\s]+)$/)
    if (characterMatch && line.length > 2 && line.length < 60) {
      const charName = characterMatch[1].trim()

      // Skip blacklisted words/phrases (exact match only)
      if (blacklistedWords.includes(charName)) {
        continue
      }

      // Check if name has Yoruba characters - if yes, always allow
      const hasYorubaChars = charName.match(/[ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ]/)
      if (hasYorubaChars) {
        // It's a Yoruba name, allow it through
      } else {
        // For non-Yoruba names, check if it starts with blacklisted word
        const startsWithBlacklisted = blacklistedWords.some(word => charName.startsWith(word + ' '))
        if (startsWithBlacklisted) {
          continue
        }

        // Skip if character name is too generic (mostly common words)
        const words = charName.split(/\s+/)
        const commonWordCount = words.filter(w => blacklistedWords.includes(w)).length
        if (words.length > 1 && commonWordCount >= words.length - 1) {
          continue
        }
      }

      // Check if this is likely a character name by looking ahead
      let isCharacter = false
      for (let j = 1; j <= 10 && i + j < lines.length; j++) {
        const nextLine = lines[i + j].trim()
        if (nextLine.startsWith('YORUBA:') || nextLine.startsWith('ENGLISH INTERPRETATION:') || nextLine.startsWith('Yoruba:')) {
          isCharacter = true
          break
        }
        // Also check if next line looks like dialogue (not scene/episode header)
        if (j >= 2 && !nextLine.match(/^(SCENE|EPISODE|SETTING|CUT|FADE|END|PROLOGUE|ACTOR|SCRIPT|NOTE|PRODUCED)/i) && nextLine.length > 5) {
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

    // Handle character with line number suffix (e.g., "ADÉGÚN — Line 1")
    const characterWithLine = line.match(/^([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ0-9\s]+)\s*—\s*Line\s+(\d+)/i)
    if (characterWithLine) {
      const charName = characterWithLine[1].trim()
      // Skip blacklisted words/phrases (exact match only)
      if (blacklistedWords.includes(charName)) {
        continue
      }

      // Check if name has Yoruba characters - if yes, always allow
      const hasYorubaChars = charName.match(/[ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ]/)
      if (hasYorubaChars) {
        // It's a Yoruba name, allow it through
      } else {
        // For non-Yoruba names, check if it starts with blacklisted word
        const startsWithBlacklisted = blacklistedWords.some(word => charName.startsWith(word + ' '))
        if (startsWithBlacklisted) {
          continue
        }

        // Skip if character name is too generic (mostly common words)
        const words = charName.split(/\s+/)
        const commonWordCount = words.filter(w => blacklistedWords.includes(w)).length
        if (words.length > 1 && commonWordCount >= words.length - 1) {
          continue
        }
      }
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
        lineNumber: parseInt(characterWithLine[2]),
      }
      continue
    }

    // Extract Yoruba dialogue (handle both YORUBA: and Yoruba:)
    if (line.startsWith('YORUBA:') || line.startsWith('Yoruba:')) {
      if (currentDialogue) {
        currentDialogue.yoruba = line.replace(/^YORUBA:\s*|^Yoruba:\s*/i, '').trim()
      }
      continue
    }

    // Handle character name with YORUBA on same line (e.g., "ADÉGÚN YORUBA: Ẹ̀yin méjèèjì")
    const charWithYoruba = line.match(/^([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ0-9\s]+)\s+YORUBA:\s*(.+)$/i)
    if (charWithYoruba) {
      const charName = charWithYoruba[1].trim()
      // Skip blacklisted words/phrases (exact match only)
      if (blacklistedWords.includes(charName)) {
        continue
      }

      // Check if name has Yoruba characters - if yes, always allow
      const hasYorubaChars = charName.match(/[ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ]/)
      if (hasYorubaChars) {
        // It's a Yoruba name, allow it through
      } else {
        // For non-Yoruba names, check if it starts with blacklisted word
        const startsWithBlacklisted = blacklistedWords.some(word => charName.startsWith(word + ' '))
        if (startsWithBlacklisted) {
          continue
        }

        // Skip if character name is too generic (mostly common words)
        const words = charName.split(/\s+/)
        const commonWordCount = words.filter(w => blacklistedWords.includes(w)).length
        if (words.length > 1 && commonWordCount >= words.length - 1) {
          continue
        }
      }
      const yorubaText = charWithYoruba[2].trim()
      currentCharacter = charName
      if (!characterSet.has(charName)) {
        characterSet.add(charName)
        result.characters.push({ name: charName, isNew: true })
      }
      currentDialogue = {
        character: charName,
        yoruba: yorubaText,
        english: '',
        scene: currentScene?.number || null,
        episode: currentEpisode?.number || null,
        lineNumber: result.dialogueLines.length + 1,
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

    // Handle character name with ENGLISH on same line
    const charWithEnglish = line.match(/^([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ0-9\s]+)\s+ENGLISH\s+INTERPRETATION:\s*(.+)$/i)
    if (charWithEnglish) {
      const charName = charWithEnglish[1].trim()
      // Skip blacklisted words/phrases (exact match only)
      if (blacklistedWords.includes(charName)) {
        continue
      }

      // Check if name has Yoruba characters - if yes, always allow
      const hasYorubaChars = charName.match(/[ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẸỌṢ]/)
      if (hasYorubaChars) {
        // It's a Yoruba name, allow it through
      } else {
        // For non-Yoruba names, check if it starts with blacklisted word
        const startsWithBlacklisted = blacklistedWords.some(word => charName.startsWith(word + ' '))
        if (startsWithBlacklisted) {
          continue
        }

        // Skip if character name is too generic (mostly common words)
        const words = charName.split(/\s+/)
        const commonWordCount = words.filter(w => blacklistedWords.includes(w)).length
        if (words.length > 1 && commonWordCount >= words.length - 1) {
          continue
        }
      }
      const englishText = charWithEnglish[2].trim()
      if (currentDialogue && currentDialogue.character === charName) {
        currentDialogue.english = englishText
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

    // Handle dialogue without labels (if line looks like dialogue and we have a current character)
    if (currentCharacter && currentDialogue && !line.startsWith('YORUBA') && !line.startsWith('ENGLISH') && !line.match(/^(SCENE|EPISODE|SETTING|CUT|FADE|END|PROLOGUE|ACTOR|SCRIPT|NOTE|PRODUCED)/i) && line.length > 5) {
      if (!currentDialogue.yoruba) {
        currentDialogue.yoruba = line
      } else if (!currentDialogue.english) {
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
async function analyzeWithAI(text: string, providerType: string = 'auto'): Promise<any> {
  // Get active providers to determine token limits
  const activeProviders = await getActiveProviders()
  const hasGemini = activeProviders.some(p => p.provider_type === 'google_gemini')
  const hasGroq = activeProviders.some(p => p.provider_type === 'groq')

  // Use appropriate limit based on available providers
  // Groq has very low limits, so use much smaller chunks
  let MAX_CHARS = 100000 // Default for Gemini
  if (hasGroq && !hasGemini) {
    MAX_CHARS = 5000 // Much smaller for Groq alone
  } else if (!hasGemini) {
    MAX_CHARS = 10000 // Smaller for other providers
  }

  const wasTruncated = text.length > MAX_CHARS
  const truncatedText = wasTruncated ? text.substring(0, MAX_CHARS) + '\n\n[Script truncated due to length...]' : text
  console.log('AI analysis - script length:', text.length, 'truncated:', wasTruncated, 'max_chars:', MAX_CHARS, 'hasGemini:', hasGemini, 'hasGroq:', hasGroq)

  const prompt = `Analyze this film script and extract the following information in JSON format.

CRITICAL INSTRUCTIONS:
1. ALWAYS include the "episodes" array - it MUST have at least one episode with number 1
2. Extract EVERY character name from the script - do not skip any character that speaks
3. Character names with Yoruba diacritical marks (GBỌ́LÁHÀN, Ọ̀TÚN, ABẸFẸ́LẸ̀, OMỌ́LABÀKẸ́, BÀBÁ TẸ́WỌ́GBÁFÀ, etc.) MUST be preserved exactly
4. Extract the ACTUAL scene numbers from script headers (e.g., "SCENE 1", "SCENE 2", "SCENE 13", "SCENE 14", "SCENE 15", "SCENE 16")
5. For each dialogue line, associate it with the EXACT scene number where it appears in the script
6. If dialogue appears BEFORE "SCENE 1" (prologue), use scene number 0 - NEVER use null
7. If dialogue has no scene header above it, use scene number 0 (prologue)
8. Preserve EXACT Yoruba characters (ẹ, ọ, ṣ, á, é, í, ó, ú, à, è, ì, ò, ù) - do NOT normalize, transliterate, or change them
9. Do NOT invent dialogue - only extract what is explicitly in the script
10. If a line has "[Exact Yoruba speech to be restored]" or similar placeholder, include it EXACTLY as-is
11. Character names like "ATTENDANT 1", "ATTENDANT 2", "THIRD CHIEF" should be included
12. The scene number for each dialogue line MUST match the scene header above it in the script
13. The "episodes" array is REQUIRED - do not return an empty array
14. SCENE NUMBER MUST NEVER BE NULL - if no scene header or before Scene 1, use 0

{
  "production": "Title of the production",
  "episodes": [
    {
      "number": 1,
      "title": "Episode title (extract from EPISODE header or 'Episode 1')",
      "scenes": number of scenes,
      "dialogueLines": number of dialogue lines
    }
  ],
  "characters": [
    {
      "name": "Character name (preserve exact spelling including Yoruba diacritics)",
      "isNew": true
    }
  ],
  "dialogueLines": [
    {
      "character": "Character name (exact spelling)",
      "yoruba": "Yoruba dialogue text (exact characters)",
      "english": "English interpretation",
      "scene": ACTUAL scene number from script header (e.g., 1, 2, 3, 13, 14, 15, 16 - use 0 only for prologue),
      "episode": episode number (should be 1 for single episode scripts),
      "lineNumber": line number in episode
    }
  ]
}

CRITICAL INSTRUCTIONS:
- PRESERVE ALL Yoruba special characters EXACTLY as they appear: ẹ, ọ, ṣ, ẹ, ọ, Ṣ, Ẹ, Ọ, etc.
- DO NOT replace or modify any Yoruba characters - copy them character-for-character
- Maintain exact spelling, accents, and diacritics from the original text
- Character names are in ALL CAPS with Yoruba characters preserved
- The Yoruba text contains UTF-8 Unicode characters - do not encode or decode them
- Extract ALL characters who speak dialogue - don't skip any
- Extract ALL dialogue lines with both Yoruba and English text
- Characters to extract: ADÉGÚN, ATTENDANT 1, ATTENDANT 2, BÀBÁ TẸ́WỌ́GBÁFÀ, ÀKÀNNÍ, GBỌ́LÁHÀN, ỌBA ỌLÁTÚNDÉ, ELDERLY WITNESS, ADÉṢÍNÀ, BASHORUN, Ọ̀TÚN, THIRD CHIEF, ABẸFẸ́LẸ̀, OMỌ́LABÀKẸ́, ADÉWÁLÉ
- Do NOT skip GBỌ́LÁHÀN, Ọ̀TÚN, ABẸFẸ́LẸ̀, OMỌ́LABÀKẸ́, or BÀBÁ TẸ́WỌ́GBÁFÀ
- Match dialogue to the correct episode and scene
- Look for YORUBA: and ENGLISH INTERPRETATION: labels
- If format is different, still extract the dialogue pairs

Script content:
${truncatedText}`

  // Get active providers from database
  const allProviders = await getActiveProviders()

  if (allProviders.length === 0) {
    throw new Error('No active AI providers configured. Please add providers in the admin dashboard.')
  }

  console.log('Active providers:', allProviders.map(p => `${p.display_name} (${p.provider_type})`))

  // Filter by provider type if specified
  const filteredProviders = providerType === 'auto'
    ? allProviders
    : allProviders.filter(p => p.provider_type === providerType)

  if (filteredProviders.length === 0) {
    throw new Error(`No active providers of type ${providerType} found`)
  }

  // Sort providers: prefer Gemini (google_gemini) for large scripts due to higher token limits
  // Otherwise use priority order
  const sortedProviders = [...filteredProviders].sort((a, b) => {
    // Prioritize Gemini first for better handling of large scripts
    if (a.provider_type === 'google_gemini' && b.provider_type !== 'google_gemini') {
      return -1
    }
    if (b.provider_type === 'google_gemini' && a.provider_type !== 'google_gemini') {
      return 1
    }
    // Otherwise use priority order
    return (a.priority || 999) - (b.priority || 999)
  })

  console.log('Trying providers in order:', sortedProviders.map(p => `${p.display_name} (${p.provider_type})`))

  // Try providers in sorted order
  const providerErrors: string[] = []
  for (const provider of sortedProviders) {
    try {
      const result = await callAIProvider(provider, prompt)
      if (result) {
        // Ensure episodes array exists and has at least one episode
        if (!result.episodes || result.episodes.length === 0) {
          console.warn('AI did not extract episodes, adding default episode')
          result.episodes = [{
            number: 1,
            title: result.production || 'Episode 1',
            scenes: 0,
            dialogueLines: result.dialogueLines?.length || 0,
          }]
        }

        // Ensure all dialogue lines have episode number
        if (result.dialogueLines) {
          result.dialogueLines = result.dialogueLines.map((d: any) => ({
            ...d,
            episode: d.episode || 1,
          }))
        }

        return { ...result, aiProvider: provider.display_name, aiUsed: true, providerId: provider.id, scriptTruncated: wasTruncated }
      }
    } catch (error) {
      console.error(`AI provider ${provider.display_name} failed:`, error)
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      providerErrors.push(`${provider.display_name}: ${errorMsg}`)
      // Continue to next provider instead of throwing on token errors
      // This allows trying Gemini if Groq fails due to token limits
      continue
    }
  }

  // All AI providers failed - throw error with details
  const errorDetails = providerErrors.join('; ')
  console.error('All AI providers failed:', errorDetails)
  throw new Error(`All AI providers failed. Errors: ${errorDetails}. Please check your AI provider configuration (API keys, model names) in the admin dashboard. If the script is too large, consider using a model with higher token limits (like Gemini) or split the script into smaller parts.`)
}

async function callAIProvider(provider: any, prompt: string): Promise<any> {
  switch (provider.provider_type) {
    case 'google_gemini':
      return await callGemini(provider, prompt)
    case 'openrouter':
      return await callOpenRouter(provider, prompt)
    case 'groq':
      return await callGroq(provider, prompt)
    case 'openai':
      return await callOpenAI(provider, prompt)
    case 'self_hosted':
    case 'custom':
      return await callCustom(provider, prompt)
    default:
      throw new Error(`Unknown AI provider type: ${provider.provider_type}`)
  }
}

async function callGemini(provider: any, prompt: string): Promise<any> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${provider.model}:generateContent?key=${provider.api_key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 81920, // Increased from 8192 to handle larger scripts
        },
      }),
      signal: AbortSignal.timeout(provider.request_timeout_ms || 60000), // Increased timeout to 60s
    }
  )

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Gemini API error')
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new Error('No response from Gemini')

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON found in Gemini response. The response may have been truncated. Try reducing the script size or using a smaller script.')

  try {
    return JSON.parse(jsonMatch[0])
  } catch (parseError) {
    console.error('JSON parse error in Gemini response:', parseError)
    throw new Error('Failed to parse Gemini response as JSON. The response may have been truncated or malformed. Try reducing the script size.')
  }
}

async function callOpenRouter(provider: any, prompt: string): Promise<any> {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${provider.api_key}`,
    },
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 8192,
    }),
    signal: AbortSignal.timeout(provider.request_timeout_ms || 30000),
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

async function callGroq(provider: any, prompt: string): Promise<any> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${provider.api_key}`,
    },
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 8192,
    }),
    signal: AbortSignal.timeout(provider.request_timeout_ms || 30000),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Groq API error')
  }

  const text = data.choices?.[0]?.message?.content
  if (!text) throw new Error('No response from Groq')

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON found in Groq response')

  return JSON.parse(jsonMatch[0])
}

async function callOpenAI(provider: any, prompt: string): Promise<any> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${provider.api_key}`,
    },
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 8192,
    }),
    signal: AbortSignal.timeout(provider.request_timeout_ms || 30000),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'OpenAI API error')
  }

  const text = data.choices?.[0]?.message?.content
  if (!text) throw new Error('No response from OpenAI')

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON found in OpenAI response')

  return JSON.parse(jsonMatch[0])
}

async function callCustom(provider: any, prompt: string): Promise<any> {
  if (!provider.base_url) throw new Error('Base URL required for custom provider')

  const response = await fetch(`${provider.base_url}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${provider.api_key}`,
    },
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 8192,
    }),
    signal: AbortSignal.timeout(provider.request_timeout_ms || 30000),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Custom provider API error')
  }

  const text = data.choices?.[0]?.message?.content
  if (!text) throw new Error('No response from custom provider')

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON found in custom provider response')

  return JSON.parse(jsonMatch[0])
}
