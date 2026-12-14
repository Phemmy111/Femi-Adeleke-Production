import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Read file content
    const text = await file.text()

    // Parse the script
    const analysis = parseScript(text)

    return NextResponse.json(analysis)
  } catch (error) {
    console.error('Script analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze script' },
      { status: 500 }
    )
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

    // Extract production title
    if (line.match(/^[A-Z\s]+$/i) && i < 10 && !result.production) {
      const potentialTitle = line.trim()
      if (potentialTitle.length > 2 && potentialTitle.length < 50) {
        result.production = potentialTitle
      }
    }

    // Extract episode
    const episodeMatch = line.match(/^EPISODE\s+(\d+):\s*(.+)$/i)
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

    // Extract scene
    const sceneMatch = line.match(/^SCENE\s+(\d+)\s*—\s*(.+)$/i)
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

    // Extract character name (all caps, followed by dialogue)
    const characterMatch = line.match(/^([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞ\s]+)$/)
    if (characterMatch && line.length > 2 && line.length < 30) {
      const charName = characterMatch[1].trim()
      // Check if next line has YORUBA or dialogue
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim()
        if (nextLine.startsWith('YORUBA:') || nextLine.match(/^[A-ZÀ-Ú\s]+$/i)) {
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
          }
          continue
        }
      }
    }

    // Extract Yoruba dialogue
    if (line.startsWith('YORUBA:')) {
      if (currentDialogue) {
        currentDialogue.yoruba = line.replace('YORUBA:', '').trim()
      }
      continue
    }

    // Extract English interpretation
    if (line.startsWith('ENGLISH INTERPRETATION:')) {
      if (currentDialogue) {
        currentDialogue.english = line.replace('ENGLISH INTERPRETATION:', '').trim()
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

    // Simple dialogue format (no YORUBA/ENGLISH labels)
    if (currentCharacter && !line.startsWith('YORUBA:') && !line.startsWith('ENGLISH INTERPRETATION:') && line.length > 0) {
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
  }

  // Add last episode if exists
  if (currentEpisode) {
    result.episodes.push(currentEpisode)
  }

  return result
}
