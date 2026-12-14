import { supabase, supabaseAdmin } from './supabase'

// Voice Profiles
export async function getVoiceProfileByClerkId(clerkUserId: string) {
  const { data, error } = await supabase
    .from('voice_profiles')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .single()

  if (error) throw error
  return data
}

export async function createVoiceProfile(data: {
  clerk_user_id: string
  full_name: string
  email: string
  whatsapp_number?: string
}) {
  const { data: profile, error } = await supabase
    .from('voice_profiles')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return profile
}

export async function updateVoiceProfile(id: string, updateData: Partial<{
  full_name: string
  whatsapp_number?: string
}>) {
  const { data, error } = await supabase
    .from('voice_profiles')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

// Productions
export async function getProductions(isAdmin = false) {
  const client = isAdmin ? supabaseAdmin : supabase
  const { data, error } = await client
    .from('voice_productions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createProduction(data: {
  title: string
  description?: string
  artwork_url?: string
  is_published?: boolean
}) {
  const { data: production, error } = await supabaseAdmin
    .from('voice_productions')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return production
}

// Character Assignments
export async function getVolunteerAssignments(volunteerId: string) {
  const { data, error } = await supabase
    .from('voice_character_assignments')
    .select(`
      *,
      character:voice_characters(*),
      volunteer:voice_profiles(*)
    `)
    .eq('volunteer_id', volunteerId)
    .eq('is_active', true)

  if (error) throw error
  return data
}

export async function getVolunteerDialogueLines(volunteerId: string) {
  const { data, error } = await supabase
    .from('voice_dialogue_lines')
    .select(`
      *,
      production:voice_productions(title),
      episode:voice_episodes(title, episode_number),
      scene:voice_scenes(title, scene_number),
      character:voice_characters(name),
      video_clip:voice_video_clips(title, video_url, duration_seconds)
    `)
    .eq('is_published', true)
    .in('character_id', 
      supabase
        .from('voice_character_assignments')
        .select('character_id')
        .eq('volunteer_id', volunteerId)
        .eq('is_active', true)
    )

  if (error) throw error
  return data
}

// Recording Takes
export async function createRecordingTake(data: {
  dialogue_line_id: string
  volunteer_id: string
  video_playback_start_offset?: number
  recording_start_offset?: number
  recording_end_offset?: number
  original_file_path?: string
}) {
  const { data: take, error } = await supabase
    .from('voice_recording_takes')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return take
}

export async function updateRecordingTake(id: string, updateData: Partial<{
  status: string
  original_file_path?: string
  extracted_file_path?: string
  submitted_at?: string
}>) {
  const { data, error } = await supabase
    .from('voice_recording_takes')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getRecordingTakesByDialogueLine(dialogueLineId: string) {
  const { data, error } = await supabase
    .from('voice_recording_takes')
    .select('*')
    .eq('dialogue_line_id', dialogueLineId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}
