'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { supabase, supabaseAdmin } from '@/lib/supabase'
import { User, Send, Clock, CheckCircle, XCircle, ArrowLeft, Home, AudioLines, FileText } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VolunteerCharactersPage() {
  const { user } = useUser()
  const [productions, setProductions] = useState<any[]>([])
  const [characters, setCharacters] = useState<any[]>([])
  const [myRequests, setMyRequests] = useState<any[]>([])
  const [myAssignments, setMyAssignments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [selectedCharacter, setSelectedCharacter] = useState<any>(null)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [requestMessage, setRequestMessage] = useState('')

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    const { data, error } = await supabase
      .from('voice_profiles')
      .select('*')
      .eq('clerk_user_id', user?.id)
      .single()

    if (error) {
      console.error('Error loading profile:', error)
      setIsLoading(false)
    } else if (data) {
      setProfile(data)
      loadData(data.id)
    } else {
      setIsLoading(false)
    }
  }

  const loadData = async (profileId: string) => {
    setIsLoading(true)
    
    // Load productions
    const { data: prods } = await supabase
      .from('voice_productions')
      .select('*')
      .order('created_at', { ascending: false })
    setProductions(prods || [])

    // Load available characters
    const { data: chars } = await supabase
      .from('voice_characters')
      .select('*')
      .eq('is_available_for_application', true)
      .order('name', { ascending: true })
    setCharacters(chars || [])

    // Load my requests via API
    const reqRes = await fetch(`/api/voice-studio/character-requests?volunteer_id=${profileId}`)
    const reqData = await reqRes.json()
    setMyRequests(reqData.data || [])

    // Load my assignments
    const { data: assigns } = await supabase
      .from('voice_character_assignments')
      .select('*, character:voice_characters(*)')
      .eq('volunteer_id', profileId)
      .eq('is_active', true)
    setMyAssignments(assigns || [])

    setIsLoading(false)
  }

  const handleRequestCharacter = async () => {
    if (!profile || !selectedCharacter) return

    try {
      const res = await fetch('/api/voice-studio/character-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character_id: selectedCharacter.id,
          volunteer_id: profile.id,
          request_message: requestMessage,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        alert('Failed to submit request: ' + (data.error || data.message || 'Unknown error'))
        return
      }

      setShowRequestModal(false)
      setRequestMessage('')
      setSelectedCharacter(null)
      loadData(profile.id)
      alert('Request submitted successfully!')
    } catch (error) {
      console.error('Request error:', error)
      alert('Failed to submit request')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-500/20 text-emerald-400'
      case 'rejected':
        return 'bg-red-500/20 text-red-400'
      case 'pending':
        return 'bg-amber-500/20 text-amber-400'
      default:
        return 'bg-slate-500/20 text-slate-400'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />
      case 'rejected':
        return <XCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading characters...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white pb-24">
        <div className="px-4 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <Link
                href="/voice-studio/dashboard"
                className="w-10 h-10 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-cormorant font-semibold">Characters</h1>
            </div>
          </div>
        </div>

        <div className="px-4 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-6 text-center">
            <p className="text-slate-400 mb-4">Please complete your profile first.</p>
            <Link
              href="/voice-studio/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
            >
              Complete Registration
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pb-24 overflow-x-hidden">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href="/voice-studio/dashboard"
              className="w-10 h-10 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-cormorant font-semibold">Available Characters</h1>
          </div>
          <p className="text-sm text-slate-400">Browse and request character assignments organized by production</p>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6">
        <div className="w-full lg:max-w-4xl lg:mx-auto space-y-6">
          
          {/* My Assignments */}
          {myAssignments.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-emerald-400">My Assigned Characters ({myAssignments.length})</h2>
              <div className="grid grid-cols-1 gap-3">
                {myAssignments.map((assignment) => (
                  <div key={assignment.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                        <User className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{assignment.character?.name}</h3>
                        <p className="text-sm text-slate-400">Assigned on {new Date(assignment.assigned_at).toLocaleDateString()}</p>
                      </div>
                      <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* My Requests */}
          {myRequests.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-amber-400">My Requests ({myRequests.length})</h2>
              <div className="grid grid-cols-1 gap-3">
                {myRequests.map((request) => (
                  <div key={request.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400">
                        <User className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{request.character?.name}</h3>
                        <p className="text-sm text-slate-400">Requested {new Date(request.requested_at).toLocaleDateString()}</p>
                        {request.request_message && (
                          <p className="text-xs text-slate-500 mt-1">"{request.request_message}"</p>
                        )}
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(request.status)}`}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(request.status)}
                          {request.status}
                        </span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available Characters by Production */}
          {productions.map((production) => {
            const productionCharacters = characters.filter(c => c.production_id === production.id)
            if (productionCharacters.length === 0) return null

            return (
              <div key={production.id}>
                <h2 className="text-lg font-semibold mb-4 text-amber-400">{production.title}</h2>
                <div className="grid grid-cols-1 gap-3">
                  {productionCharacters.map((character) => {
                    const hasRequested = myRequests.some(r => r.character_id === character.id)
                    const isAssigned = myAssignments.some(a => a.character_id === character.id)

                    return (
                      <div key={character.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 flex-shrink-0">
                            <User className="w-6 h-6" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold">{character.name}</h3>
                            <p className="text-sm text-slate-400 mb-2 line-clamp-2">{character.description}</p>
                            <div className="text-xs text-slate-500 space-y-1">
                              {character.voice_description && (
                                <p>Voice: {character.voice_description}</p>
                              )}
                              {character.age_range && (
                                <p>Age: {character.age_range}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => {
                                setSelectedCharacter(character)
                                setShowDetailsModal(true)
                              }}
                              className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-medium transition-colors"
                            >
                              View Details
                            </button>
                            {isAssigned ? (
                              <span className="px-3 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs text-center">
                                Assigned
                              </span>
                            ) : hasRequested ? (
                              <span className="px-3 py-2 bg-amber-500/20 text-amber-400 rounded-lg text-xs text-center">
                                Requested
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedCharacter(character)
                                  setShowRequestModal(true)
                                }}
                                className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-black rounded-lg text-xs font-medium transition-colors"
                              >
                                Request
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}

          {characters.length === 0 && (
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
              <User className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Available Characters</h2>
              <p className="text-slate-400">Check back later for new character opportunities.</p>
            </div>
          )}
        </div>
      </div>

      {/* Character Details Modal */}
      {showDetailsModal && selectedCharacter && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{selectedCharacter.name}</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-400">Description</label>
                <p className="text-white">{selectedCharacter.description || 'No description'}</p>
              </div>
              
              {selectedCharacter.character_details && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-400">Character Details</label>
                  <p className="text-white whitespace-pre-wrap">{selectedCharacter.character_details}</p>
                </div>
              )}
              
              {selectedCharacter.voice_description && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-400">Voice Description</label>
                  <p className="text-white">{selectedCharacter.voice_description}</p>
                </div>
              )}
              
              {selectedCharacter.age_range && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-400">Age Range</label>
                  <p className="text-white">{selectedCharacter.age_range}</p>
                </div>
              )}
              
              {selectedCharacter.vocal_personality && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-400">Vocal Personality</label>
                  <p className="text-white">{selectedCharacter.vocal_personality}</p>
                </div>
              )}
              
              {selectedCharacter.speaking_style && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-400">Speaking Style</label>
                  <p className="text-white">{selectedCharacter.speaking_style}</p>
                </div>
              )}
              
              {selectedCharacter.acting_instructions && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-400">Acting Instructions</label>
                  <p className="text-white whitespace-pre-wrap">{selectedCharacter.acting_instructions}</p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDetailsModal(false)
                  setSelectedCharacter(null)
                }}
                className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Close
              </button>
              {!myAssignments.some(a => a.character_id === selectedCharacter.id) && 
               !myRequests.some(r => r.character_id === selectedCharacter.id) && (
                <button
                  onClick={() => {
                    setShowDetailsModal(false)
                    setShowRequestModal(true)
                  }}
                  className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
                >
                  Request Role
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Request Modal */}
      {showRequestModal && selectedCharacter && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-6 max-w-lg w-full">
            <h2 className="text-xl font-bold mb-4">Request {selectedCharacter.name}</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Why do you want this role? (Optional)</label>
              <textarea
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                placeholder="Tell the admin why you're perfect for this role..."
                className="w-full px-4 py-3 bg-[#0a0a1a] border border-[#2a2a4a] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                rows={4}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRequestModal(false)
                  setRequestMessage('')
                  setSelectedCharacter(null)
                }}
                className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestCharacter}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
        <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
          <div className="flex items-center justify-around py-2 min-w-max">
            <Link
              href="/voice-studio/dashboard"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px]">Home</span>
            </Link>

            <Link
              href="/voice-studio/characters"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-amber-400"
            >
              <User className="w-5 h-5" />
              <span className="text-[10px]">Characters</span>
            </Link>

            <Link
              href="/voice-studio/record"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <AudioLines className="w-5 h-5" />
              <span className="text-[10px]">Record</span>
            </Link>

            <Link
              href="/voice-studio/submissions"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <FileText className="w-5 h-5" />
              <span className="text-[10px]">Submit</span>
            </Link>

            <Link
              href="/voice-studio/profile"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <User className="w-5 h-5" />
              <span className="text-[10px]">Profile</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
