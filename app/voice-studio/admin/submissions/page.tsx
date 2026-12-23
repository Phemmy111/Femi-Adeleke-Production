'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckCircle, XCircle, Clock, MessageSquare, AudioLines, ChevronDown, ChevronRight, Video, User, Film, CheckSquare, Square, Download, AlertTriangle, Activity, Mic, Square as SquareIcon, Play, Pause, Trash2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [productions, setProductions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedProduction, setSelectedProduction] = useState<string>('all')
  const [expandedVolunteers, setExpandedVolunteers] = useState<Set<string>>(new Set())
  const [expandedEpisodes, setExpandedEpisodes] = useState<Set<string>>(new Set())
  const [expandedVideos, setExpandedVideos] = useState<Set<string>>(new Set())
  const [expandedAudioQuality, setExpandedAudioQuality] = useState<Set<string>>(new Set())
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)
  const [selectedSubmissions, setSelectedSubmissions] = useState<Set<string>>(new Set())
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [bulkAction, setBulkAction] = useState<'approve' | 'reject' | 'retake'>('approve')
  const [bulkComments, setBulkComments] = useState('')
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [analyzingAudio, setAnalyzingAudio] = useState<string | null>(null)
  const [reviewForm, setReviewForm] = useState({
    action: 'approve',
    comments: '',
  })

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [uploadingFeedback, setUploadingFeedback] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  // Cleanup recorded URL when component unmounts
  useEffect(() => {
    return () => {
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl)
      }
    }
  }, [recordedUrl])

  const loadData = async () => {
    setIsLoading(true)
    
    // Load productions
    const { data: prods } = await supabase
      .from('voice_productions')
      .select('*')
      .order('created_at', { ascending: false })
    setProductions(prods || [])

    // Load submissions with full relations
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue_line:voice_dialogue_lines(
          *,
          character:voice_characters(*),
          scene:voice_scenes(*),
          episode:voice_episodes(*)
        ),
        volunteer:voice_profiles(*)
      `)
      .in('status', ['submitted', 'under_review', 'approved', 'rejected'])
      .order('created_at', { ascending: false })

    // Helper to resolve production ID, preferring dialogue_line/character over episode
    // so lines mistakenly linked to a legacy episode still appear under the right production
    const getProductionId = (s: any) =>
      s.dialogue_line?.production_id ||
      s.dialogue_line?.character?.production_id ||
      s.dialogue_line?.episode?.production_id ||
      null

    // Fetch production data separately and merge
    const productionIds = [...new Set((data || []).map(getProductionId).filter(Boolean))]
    let productionsMap: any = {}
    if (productionIds.length > 0) {
      const { data: prods } = await supabase
        .from('voice_productions')
        .select('*')
        .in('id', productionIds)
      productionsMap = (prods || []).reduce((acc: any, p: any) => ({ ...acc, [p.id]: p }), {})
    }

    // Merge production data into submissions and handle video clips
    const submissionsWithProduction = (data || []).map(s => {
      const dialogueLine = s.dialogue_line
      const resolvedProductionId = getProductionId(s)
      const resolvedProduction = resolvedProductionId ? (productionsMap[resolvedProductionId] || null) : null
      
      // Use reference_video_url from recording take, then fallback to scene video_url
      const videoUrl = s.reference_video_url || dialogueLine?.scene?.video_url
      
      return {
        ...s,
        resolved_production_id: resolvedProductionId,
        dialogue_line: {
          ...dialogueLine,
          production: resolvedProduction,
          episode: dialogueLine?.episode ? {
            ...dialogueLine.episode,
            production: resolvedProduction
          } : null,
          video_clip: videoUrl ? { video_url: videoUrl } : null
        }
      }
    })

    if (error) {
      console.error('Error loading submissions:', error)
    } else {
      setSubmissions(submissionsWithProduction)
    }
    setIsLoading(false)
  }

  // Group submissions hierarchically
  const groupedSubmissions = () => {
    const getProductionId = (s: any) =>
      s.resolved_production_id ||
      s.dialogue_line?.production_id ||
      s.dialogue_line?.character?.production_id ||
      s.dialogue_line?.episode?.production_id ||
      'unknown'

    const filtered = selectedProduction === 'all' 
      ? submissions 
      : submissions.filter(s => getProductionId(s) === selectedProduction)

    const grouped: any = {}

    filtered.forEach(submission => {
      const volunteerId = submission.volunteer_id
      const volunteerName = submission.volunteer?.full_name || 'Unknown'
      const productionId = getProductionId(submission)
      const productionName =
        submission.dialogue_line?.episode?.production?.title ||
        submission.dialogue_line?.production?.title ||
        'Unknown'
      const episodeId = submission.dialogue_line?.episode_id || 'unknown'
      const episodeName = submission.dialogue_line?.episode?.title || 'Unknown'
      const sceneId = submission.dialogue_line?.scene_id || 'unknown'
      const sceneName = submission.dialogue_line?.scene?.name || submission.dialogue_line?.scene?.scene_number || 'Unknown'

      if (!grouped[productionId]) {
        grouped[productionId] = { name: productionName, volunteers: {} }
      }
      if (!grouped[productionId].volunteers[volunteerId]) {
        grouped[productionId].volunteers[volunteerId] = { name: volunteerName, episodes: {} }
      }
      if (!grouped[productionId].volunteers[volunteerId].episodes[episodeId]) {
        grouped[productionId].volunteers[volunteerId].episodes[episodeId] = { name: episodeName, scenes: {} }
      }
      if (!grouped[productionId].volunteers[volunteerId].episodes[episodeId].scenes[sceneId]) {
        grouped[productionId].volunteers[volunteerId].episodes[episodeId].scenes[sceneId] = { name: sceneName, submissions: [] }
      }

      grouped[productionId].volunteers[volunteerId].episodes[episodeId].scenes[sceneId].submissions.push(submission)
    })

    return grouped
  }

  const toggleVolunteer = (volunteerId: string) => {
    const newExpanded = new Set(expandedVolunteers)
    if (newExpanded.has(volunteerId)) {
      newExpanded.delete(volunteerId)
    } else {
      newExpanded.add(volunteerId)
    }
    setExpandedVolunteers(newExpanded)
  }

  const toggleEpisode = (episodeId: string) => {
    const newExpanded = new Set(expandedEpisodes)
    if (newExpanded.has(episodeId)) {
      newExpanded.delete(episodeId)
    } else {
      newExpanded.add(episodeId)
    }
    setExpandedEpisodes(newExpanded)
  }

  const toggleVideo = (submissionId: string) => {
    const newExpanded = new Set(expandedVideos)
    if (newExpanded.has(submissionId)) {
      newExpanded.delete(submissionId)
    } else {
      newExpanded.add(submissionId)
    }
    setExpandedVideos(newExpanded)
  }

  const toggleAudioQuality = (submissionId: string) => {
    const newExpanded = new Set(expandedAudioQuality)
    if (newExpanded.has(submissionId)) {
      newExpanded.delete(submissionId)
    } else {
      newExpanded.add(submissionId)
    }
    setExpandedAudioQuality(newExpanded)
  }

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be')
  }

  const getYouTubeEmbedUrl = (url: string) => {
    const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1]
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null
  }

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      audioChunksRef.current = []
      
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        setRecordedBlob(blob)
        const url = URL.createObjectURL(blob)
        setRecordedUrl(url)
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Failed to access microphone. Please ensure you have granted microphone permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const deleteRecording = () => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl)
    }
    setRecordedBlob(null)
    setRecordedUrl(null)
    setIsPlaying(false)
  }

  const playRecording = () => {
    if (audioRef.current && recordedUrl) {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const pauseRecording = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  const uploadVoiceFeedback = async () => {
    if (!recordedBlob || !selectedSubmission) return

    setUploadingFeedback(true)
    try {
      // Check if blob is valid
      console.log('Blob size:', recordedBlob.size, 'Type:', recordedBlob.type)
      
      if (recordedBlob.size === 0) {
        alert('Recording is empty. Please record again.')
        return
      }

      // Use a simple filename without special characters
      const fileName = `feedback_${selectedSubmission.id}_${Date.now()}.webm`
      
      console.log('Uploading to bucket: recordings, file:', fileName)
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('recordings')
        .upload(fileName, recordedBlob, {
          contentType: 'audio/webm',
          upsert: false
        })

      if (uploadError) {
        console.error('Upload error details:', uploadError)
        alert(`Failed to upload voice feedback: ${uploadError.message}\n\nDetails: ${JSON.stringify(uploadError)}`)
        return
      }

      console.log('Upload successful:', uploadData)

      const { data: { publicUrl } } = supabase.storage
        .from('recordings')
        .getPublicUrl(fileName)

      console.log('Public URL:', publicUrl)

      // Update recording with voice feedback URL
      const { error: updateError } = await supabase
        .from('voice_recording_takes')
        .update({ admin_voice_feedback_url: publicUrl })
        .eq('id', selectedSubmission.id)

      if (updateError) {
        console.error('Update error:', updateError)
        alert('Failed to save voice feedback to database')
        return
      }

      // Clear recording and reload data
      deleteRecording()
      loadData()
      alert('Voice feedback saved successfully!')
    } catch (error) {
      console.error('Error uploading voice feedback:', error)
      alert(`Failed to upload voice feedback: ${error}`)
    } finally {
      setUploadingFeedback(false)
    }
  }

  const handleReview = async () => {
    if (!selectedSubmission) return

    // Upload voice feedback if exists
    if (recordedBlob) {
      await uploadVoiceFeedback()
    }

    const { error } = await supabase
      .from('voice_recording_takes')
      .update({
        status: reviewForm.action === 'approve' ? 'approved' : reviewForm.action === 'retake' ? 'draft' : 'rejected',
        admin_review_comments: reviewForm.comments,
      })
      .eq('id', selectedSubmission.id)

    if (error) {
      console.error('Error updating recording:', error)
      alert('Failed to update recording')
    } else {
      // Send email notification
      try {
        const emailEndpoint = reviewForm.action === 'approve' 
          ? '/api/email/submission-approved'
          : '/api/email/submission-rejected'
        
        await fetch(emailEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ submissionId: selectedSubmission.id }),
        })
      } catch (emailError) {
        console.error('Failed to send email:', emailError)
        // Don't block the workflow if email fails
      }

      alert(`Recording ${reviewForm.action === 'approve' ? 'approved' : reviewForm.action === 'retake' ? 'sent back for retake' : 'rejected'} successfully!`)
      setShowReviewModal(false)
      setReviewForm({ action: 'approve', comments: '' })
      deleteRecording()
      loadData()
    }
  }

  const handleBulkAction = async () => {
    if (selectedSubmissions.size === 0) return

    const status = bulkAction === 'approve' ? 'approved' : bulkAction === 'retake' ? 'draft' : 'rejected'
    const { error } = await supabase
      .from('voice_recording_takes')
      .update({
        status,
        admin_review_comments: bulkComments,
      })
      .in('id', Array.from(selectedSubmissions))

    if (error) {
      console.error('Error updating recordings:', error)
      alert('Failed to update recordings')
    } else {
      alert(`${selectedSubmissions.size} recordings ${bulkAction === 'approve' ? 'approved' : bulkAction === 'retake' ? 'sent back for retake' : 'rejected'} successfully!`)
      setShowBulkModal(false)
      setSelectedSubmissions(new Set())
      setBulkComments('')
      loadData()
    }
  }

  const toggleSelectAll = () => {
    if (selectedSubmissions.size === submissions.length) {
      setSelectedSubmissions(new Set())
    } else {
      setSelectedSubmissions(new Set(submissions.map(s => s.id)))
    }
  }

  const toggleSubmissionSelection = (id: string) => {
    const newSelected = new Set(selectedSubmissions)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedSubmissions(newSelected)
  }

  const handleBulkExport = async () => {
    try {
      const res = await fetch('/api/admin/batch-export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recordingIds: Array.from(selectedSubmissions),
          format: 'json'
        })
      })
      const data = await res.json()
      if (res.ok) {
        // Create and download JSON file
        const blob = new Blob([JSON.stringify(data.exportData, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `recordings_export_${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        alert(`Exported ${data.count} recordings successfully!`)
      } else {
        alert('Failed to export: ' + data.error)
      }
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export recordings')
    }
  }

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-400/10'
    if (score >= 60) return 'text-yellow-400 bg-yellow-400/10'
    return 'text-red-400 bg-red-400/10'
  }

  const getQualityIcon = (quality: any) => {
    if (quality?.audio_clipping_detected) return <AlertTriangle className="w-4 h-4 text-red-400" />
    if (quality?.audio_quality_score >= 80) return <Activity className="w-4 h-4 text-emerald-400" />
    return <Activity className="w-4 h-4 text-yellow-400" />
  }

  const analyzeAudioQuality = async (recordingId: string, audioUrl?: string) => {
    console.log('Starting audio analysis for recording:', recordingId)
    console.log('Audio URL:', audioUrl)
    setAnalyzingAudio(recordingId)
    try {
      const res = await fetch('/api/admin/audio-quality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recordingId, audioUrl })
      })
      const data = await res.json()
      console.log('Analysis response:', data)
      if (res.ok) {
        // Update local state with analysis results
        setSubmissions(prev => prev.map(sub =>
          sub.id === recordingId
            ? { ...sub, ...data.analysis }
            : sub
        ))
      } else {
        console.error('Failed to analyze:', data.error)
      }
    } catch (error) {
      console.error('Analysis error:', error)
    } finally {
      setAnalyzingAudio(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
      case 'rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'submitted':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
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

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 md:mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">Submissions Review</h1>
          <p className="text-sm md:text-base text-slate-400">Review and approve volunteer dialogue submissions</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={selectedProduction}
            onChange={(e) => setSelectedProduction(e.target.value)}
            className="px-3 py-2 md:px-4 md:py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm md:text-base w-full sm:w-auto"
          >
            <option value="all">All Productions</option>
            {productions.map((prod) => (
              <option key={prod.id} value={prod.id}>{prod.title}</option>
            ))}
          </select>
          {selectedSubmissions.size > 0 && (
            <div className="flex gap-2">
              <button
                onClick={() => { setBulkAction('approve'); setShowBulkModal(true) }}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white text-sm font-medium"
              >
                Approve ({selectedSubmissions.size})
              </button>
              <button
                onClick={() => { setBulkAction('reject'); setShowBulkModal(true) }}
                className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-white text-sm font-medium"
              >
                Reject ({selectedSubmissions.size})
              </button>
              <button
                onClick={() => { setBulkAction('retake'); setShowBulkModal(true) }}
                className="px-3 py-2 bg-orange-600 hover:bg-orange-500 rounded-lg text-white text-sm font-medium"
              >
                Retake ({selectedSubmissions.size})
              </button>
              <button
                onClick={handleBulkExport}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white text-sm font-medium flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={() => setSelectedSubmissions(new Set())}
                className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-white text-sm font-medium"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bulk Selection Header */}
      {submissions.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSelectAll}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {selectedSubmissions.size === submissions.length ? (
                <CheckSquare className="w-5 h-5 text-emerald-400" />
              ) : (
                <Square className="w-5 h-5 text-slate-400" />
              )}
            </button>
            <span className="text-sm text-slate-400">
              {selectedSubmissions.size > 0 ? `${selectedSubmissions.size} selected` : 'Select all'}
            </span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading submissions...</div>
      ) : submissions.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <Clock className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Submissions Yet</h3>
          <p className="text-slate-400">
            Volunteers will submit their dialogue recordings here for your review.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedSubmissions()).map(([productionId, production]: any) => (
            <div key={productionId} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              <div className="bg-slate-800/50 px-4 py-3 md:px-6 md:py-4 flex items-center gap-2 md:gap-3">
                <Film className="w-4 h-4 md:w-5 md:h-5 text-emerald-400" />
                <h2 className="text-lg md:text-xl font-semibold">{production.name}</h2>
              </div>
              
              {Object.entries(production.volunteers).map(([volunteerId, volunteer]: any) => (
                <div key={volunteerId} className="border-t border-white/10">
                  <button
                    onClick={() => toggleVolunteer(volunteerId)}
                    className="w-full px-4 py-3 md:px-6 md:py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-2 md:gap-3">
                      <User className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                      <span className="font-semibold text-sm md:text-base">{volunteer.name}</span>
                      <span className="text-xs md:text-sm text-slate-400">
                        ({Object.values(volunteer.episodes).reduce((acc: number, ep: any) => 
                          acc + Object.values(ep.scenes).reduce((acc2: number, sc: any) => 
                            acc2 + sc.submissions.length, 0), 0)} submissions)
                      </span>
                    </div>
                    {expandedVolunteers.has(volunteerId) ? (
                      <ChevronDown className="w-4 h-4 md:w-5 md:h-5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-slate-400" />
                    )}
                  </button>

                  {expandedVolunteers.has(volunteerId) && (
                    <div className="px-4 pb-4 md:px-6 md:pb-4 space-y-3 md:space-y-4">
                      {Object.entries(volunteer.episodes).map(([episodeId, episode]: any) => (
                        <div key={episodeId} className="bg-slate-900/50 rounded-lg p-3 md:p-4">
                          <button
                            onClick={() => toggleEpisode(episodeId)}
                            className="w-full flex items-center justify-between mb-2 md:mb-3 hover:bg-slate-800 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <Video className="w-4 h-4 text-purple-400" />
                              <span className="font-medium text-sm md:text-base">{episode.name}</span>
                            </div>
                            {expandedEpisodes.has(episodeId) ? (
                              <ChevronDown className="w-4 h-4 text-slate-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            )}
                          </button>

                          {expandedEpisodes.has(episodeId) && (
                            <div className="space-y-2 md:space-y-3 pl-3 md:pl-4">
                              {Object.entries(episode.scenes).map(([sceneId, scene]: any) => (
                                <div key={sceneId} className="bg-black/30 rounded-lg p-2 md:p-3">
                                  <div className="text-xs md:text-sm text-slate-400 mb-2 font-medium">{scene.name}</div>
                                  {scene.submissions.map((submission: any) => (
                                    <div
                                      key={submission.id}
                                      className={`bg-white/5 border rounded-lg p-3 md:p-4 mb-2 md:mb-3 hover:border-emerald-500/30 transition-all ${selectedSubmissions.has(submission.id) ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/10'}`}
                                    >
                                      <div className="flex items-start gap-3 mb-3">
                                        <button
                                          onClick={() => toggleSubmissionSelection(submission.id)}
                                          className="p-1 hover:bg-white/10 rounded transition-colors"
                                        >
                                          {selectedSubmissions.has(submission.id) ? (
                                            <CheckSquare className="w-5 h-5 text-emerald-400" />
                                          ) : (
                                            <Square className="w-5 h-5 text-slate-400" />
                                          )}
                                        </button>
                                        <div className="flex-1">
                                          <div className="flex flex-wrap items-center gap-2 mb-2">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(submission.status)}`}>
                                              <span className="flex items-center gap-1">
                                                {getStatusIcon(submission.status)}
                                                {submission.status}
                                              </span>
                                            </span>
                                            {submission.audio_quality_score && (
                                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${getQualityColor(submission.audio_quality_score)}`}>
                                                {getQualityIcon(submission)}
                                                {submission.audio_quality_score.toFixed(0)}%
                                              </span>
                                            )}
                                            <span className="text-xs text-slate-500">
                                              Role: {submission.dialogue_line?.character?.name}
                                            </span>
                                            <span className="text-xs text-slate-400 bg-slate-400/10 px-2 py-0.5 rounded">
                                              <Clock className="w-3 h-3 inline mr-1" />
                                              {formatDateTime(submission.submitted_at || submission.created_at)}
                                            </span>
                                          </div>
                                          <p className="text-xs md:text-sm text-slate-300 mb-1 line-clamp-2">
                                            {submission.dialogue_line?.yoruba_dialogue}
                                          </p>
                                          <p className="text-xs text-slate-500">
                                            {submission.dialogue_line?.english_interpretation}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Audio Quality Analysis */}
                                      {submission.audio_quality_score && (
                                        <div className="bg-slate-800/50 rounded-lg mb-2 md:mb-3 overflow-hidden">
                                          <button
                                            onClick={() => toggleAudioQuality(submission.id)}
                                            className="w-full px-3 py-2 md:px-4 md:py-3 flex items-center justify-between hover:bg-slate-700/50 transition-colors"
                                          >
                                            <div className="flex items-center gap-2">
                                              <Activity className="w-3 h-3 md:w-4 md:h-4 text-emerald-400" />
                                              <span className="text-xs md:text-sm font-medium">
                                                Audio Quality Analysis
                                              </span>
                                            </div>
                                            {expandedAudioQuality.has(submission.id) ? (
                                              <ChevronDown className="w-3 h-3 md:w-4 md:h-4 text-slate-400" />
                                            ) : (
                                              <ChevronRight className="w-3 h-3 md:w-4 md:h-4 text-slate-400" />
                                            )}
                                          </button>
                                          {expandedAudioQuality.has(submission.id) && (
                                            <div className="px-3 pb-3 md:px-4 md:pb-4">
                                              <div className="grid grid-cols-2 gap-2 text-xs">
                                                <div>
                                                  <span className="text-slate-400">Quality Score:</span>
                                                  <span className={`ml-1 font-medium ${getQualityColor(submission.audio_quality_score)}`}>
                                                    {submission.audio_quality_score.toFixed(1)}%
                                                  </span>
                                                </div>
                                                <div>
                                                  <span className="text-slate-400">SNR:</span>
                                                  <span className="ml-1 font-medium text-white">
                                                    {submission.audio_snr_db?.toFixed(1) || 'N/A'} dB
                                                  </span>
                                                </div>
                                                <div>
                                                  <span className="text-slate-400">Noise Level:</span>
                                                  <span className="ml-1 font-medium text-white">
                                                    {submission.audio_noise_level?.toFixed(1) || 'N/A'} dB
                                                  </span>
                                                </div>
                                                <div>
                                                  <span className="text-slate-400">Clipping:</span>
                                                  <span className={`ml-1 font-medium ${submission.audio_clipping_detected ? 'text-red-400' : 'text-emerald-400'}`}>
                                                    {submission.audio_clipping_detected ? 'Detected' : 'None'}
                                                  </span>
                                                </div>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      {submission.admin_review_comments && (
                                        <div className="bg-slate-800/50 rounded-lg p-2 md:p-3 mb-2 md:mb-3">
                                          <p className="text-xs md:text-sm font-medium mb-1 flex items-center gap-2 text-amber-400">
                                            <MessageSquare className="w-3 h-3 md:w-4 md:h-4" />
                                            Admin Review Comments:
                                          </p>
                                          <p className="text-xs md:text-sm text-slate-400">{submission.admin_review_comments}</p>
                                        </div>
                                      )}

                                      {submission.admin_voice_feedback_url && (
                                        <div className="bg-slate-800/50 rounded-lg p-2 md:p-3 mb-2 md:mb-3">
                                          <p className="text-xs md:text-sm font-medium mb-2 flex items-center gap-2 text-purple-400">
                                            <Mic className="w-3 h-3 md:w-4 md:h-4" />
                                            Admin Voice Feedback:
                                          </p>
                                          <audio
                                            src={submission.admin_voice_feedback_url}
                                            className="w-full"
                                            controls
                                          />
                                        </div>
                                      )}

                                      <div className="bg-slate-800/50 rounded-lg mb-2 md:mb-3 overflow-hidden">
                                        <button
                                          onClick={() => submission.dialogue_line?.video_clip?.video_url && toggleVideo(submission.id)}
                                          className="w-full px-3 py-2 md:px-4 md:py-3 flex items-center justify-between hover:bg-slate-700/50 transition-colors"
                                          disabled={!submission.dialogue_line?.video_clip?.video_url}
                                        >
                                          <div className="flex items-center gap-2">
                                            <Video className={`w-3 h-3 md:w-4 md:h-4 ${submission.dialogue_line?.video_clip?.video_url ? 'text-emerald-400' : 'text-slate-500'}`} />
                                            <span className={`text-xs md:text-sm font-medium ${submission.dialogue_line?.video_clip?.video_url ? '' : 'text-slate-500'}`}>
                                              Reference Video
                                              {!submission.dialogue_line?.video_clip?.video_url && ' (Not Available)'}
                                            </span>
                                          </div>
                                          {submission.dialogue_line?.video_clip?.video_url && (
                                            <>
                                              {expandedVideos.has(submission.id) ? (
                                                <ChevronDown className="w-3 h-3 md:w-4 md:h-4 text-slate-400" />
                                              ) : (
                                                <ChevronRight className="w-3 h-3 md:w-4 md:h-4 text-slate-400" />
                                              )}
                                            </>
                                          )}
                                        </button>
                                        {expandedVideos.has(submission.id) && submission.dialogue_line?.video_clip?.video_url && (
                                          <div className="px-3 pb-3 md:px-4 md:pb-4">
                                            {isYouTubeUrl(submission.dialogue_line.video_clip.video_url) ? (
                                              <div className="aspect-video w-full rounded overflow-hidden">
                                                <iframe
                                                  src={getYouTubeEmbedUrl(submission.dialogue_line.video_clip.video_url) || ''}
                                                  className="w-full h-full"
                                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                  allowFullScreen
                                                />
                                              </div>
                                            ) : (
                                              <video
                                                src={submission.dialogue_line.video_clip.video_url}
                                                className="w-full rounded"
                                                controls
                                                style={{ maxHeight: '200px' }}
                                              />
                                            )}
                                          </div>
                                        )}
                                      </div>

                                      {submission.original_file_path && (
                                        <div className="bg-slate-800/50 rounded-lg p-2 md:p-3 mb-2 md:mb-3">
                                          <div className="flex items-center gap-2 mb-2">
                                            <AudioLines className="w-3 h-3 md:w-4 md:h-4 text-blue-400" />
                                            <span className="text-xs md:text-sm font-medium">Audio Submission</span>
                                          </div>
                                          <audio
                                            src={submission.original_file_path}
                                            className="w-full"
                                            controls
                                          />
                                        </div>
                                      )}

                                      <div className="flex flex-col sm:flex-row gap-2">
                                        <button
                                          onClick={() => {
                                            setSelectedSubmission(submission)
                                            setReviewForm({ action: 'approve', comments: '' })
                                            setShowReviewModal(true)
                                          }}
                                          className="flex-1 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs md:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                                        >
                                          <CheckCircle className="w-3 h-3 md:w-4 md:h-4" />
                                          Approve
                                        </button>
                                        <button
                                          onClick={() => {
                                            setSelectedSubmission(submission)
                                            setReviewForm({ action: 'reject', comments: '' })
                                            setShowReviewModal(true)
                                          }}
                                          className="flex-1 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-xs md:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                                        >
                                          <XCircle className="w-3 h-3 md:w-4 md:h-4" />
                                          Reject
                                        </button>
                                        <button
                                          onClick={() => {
                                            setSelectedSubmission(submission)
                                            setReviewForm({ action: 'retake', comments: '' })
                                            setShowReviewModal(true)
                                          }}
                                          className="flex-1 py-2 bg-orange-600/20 hover:bg-orange-600/30 text-orange-400 text-xs md:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                                        >
                                          <MessageSquare className="w-3 h-3 md:w-4 md:h-4" />
                                          Request Retake
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.preventDefault()
                                            e.stopPropagation()
                                            analyzeAudioQuality(submission.id, submission.extracted_file_path || submission.original_file_path)
                                          }}
                                          disabled={analyzingAudio === submission.id}
                                          className="flex-1 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs md:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                          <Activity className="w-3 h-3 md:w-4 md:h-4" />
                                          {analyzingAudio === submission.id ? 'Analyzing...' : 'Analyze'}
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {reviewForm.action === 'approve' ? 'Approve' : reviewForm.action === 'reject' ? 'Reject' : 'Request Retake for'}{' '}
              {selectedSubmission.dialogue_line?.character?.name}
            </h2>

            <div className="space-y-6">
              {/* Voice Feedback Recording */}
              <div className="bg-slate-800/50 rounded-xl p-4">
                <label className="block text-sm font-medium mb-3 flex items-center gap-2 text-purple-400">
                  <Mic className="w-4 h-4" />
                  Voice Feedback (Optional)
                </label>
                <p className="text-xs text-slate-400 mb-3">
                  Record a voice note to give vivid corrections to the actor.
                </p>
                
                {/* Recording Controls */}
                <div className="flex items-center gap-2 mb-3">
                  {!isRecording && !recordedUrl && (
                    <button
                      onClick={startRecording}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
                    >
                      <Mic className="w-4 h-4" />
                      Record
                    </button>
                  )}
                  
                  {isRecording && (
                    <button
                      onClick={stopRecording}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors animate-pulse"
                    >
                      <SquareIcon className="w-4 h-4" />
                      Stop Recording
                    </button>
                  )}
                  
                  {recordedUrl && !isRecording && (
                    <>
                      <button
                        onClick={isPlaying ? pauseRecording : playRecording}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        {isPlaying ? 'Pause' : 'Play'}
                      </button>
                      <button
                        onClick={deleteRecording}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </>
                  )}
                </div>

                {/* Audio Player */}
                {recordedUrl && (
                  <div className="mb-3">
                    <audio
                      ref={audioRef}
                      src={recordedUrl}
                      className="w-full"
                      onEnded={() => setIsPlaying(false)}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />
                  </div>
                )}

                {/* Recording Status */}
                {isRecording && (
                  <div className="flex items-center gap-2 text-xs text-red-400">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    Recording...
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Review Comments</label>
                <textarea
                  value={reviewForm.comments}
                  onChange={(e) => setReviewForm({ ...reviewForm, comments: e.target.value })}
                  placeholder={reviewForm.action === 'approve' ? 'Optional approval notes...' : 'Please explain your decision...'}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowReviewModal(false)
                    deleteRecording()
                  }}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReview}
                  disabled={uploadingFeedback}
                  className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50"
                >
                  {uploadingFeedback ? 'Uploading...' : reviewForm.action === 'approve' ? 'Approve' : reviewForm.action === 'reject' ? 'Reject' : 'Request Retake'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-6">
              {bulkAction === 'approve' ? 'Approve' : bulkAction === 'reject' ? 'Reject' : 'Request Retake'} {selectedSubmissions.size} Recordings
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Review Comments (Optional)</label>
                <textarea
                  value={bulkComments}
                  onChange={(e) => setBulkComments(e.target.value)}
                  placeholder={bulkAction === 'approve' ? 'Optional approval notes...' : 'Please explain your decision...'}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowBulkModal(false)}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkAction}
                  className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
                >
                  {bulkAction === 'approve' ? 'Approve' : bulkAction === 'reject' ? 'Reject' : 'Request Retake'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
