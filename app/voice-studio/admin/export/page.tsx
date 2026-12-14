'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Download, Package, FileAudio, CheckCircle, Clock, RefreshCw } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function ExportPage() {
  const [episodes, setEpisodes] = useState<any[]>([])
  const [characters, setCharacters] = useState<any[]>([])
  const [selectedEpisode, setSelectedEpisode] = useState<any>(null)
  const [selectedCharacter, setSelectedCharacter] = useState<any>(null)
  const [exportType, setExportType] = useState<'individual' | 'character' | 'episode'>('individual')
  const [isExporting, setIsExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [episodesData, charactersData] = await Promise.all([
      supabase.from('voice_episodes').select('*, production:voice_productions(*)').order('episode_number'),
      supabase.from('voice_characters').select('*').order('name'),
    ])

    setEpisodes(episodesData.data || [])
    setCharacters(charactersData.data || [])
  }

  const handleExport = async () => {
    setIsExporting(true)
    setExportProgress(0)

    try {
      // Simulate export process
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 200))
        setExportProgress(i)
      }

      alert('Export complete! (Simulation - actual export requires backend implementation)')
    } catch (error) {
      console.error('Export error:', error)
      alert('Export failed')
    } finally {
      setIsExporting(false)
      setExportProgress(0)
    }
  }

  const downloadRecording = async (recording: any) => {
    if (!recording.original_file_path) {
      alert('No audio file available for this recording')
      return
    }

    // Direct download from Supabase
    const link = document.createElement('a')
    link.href = recording.original_file_path
    link.download = `${recording.dialogue_line?.character?.name}_line_${recording.id}.webm`
    link.click()
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Audio Export & Delivery</h1>
        <p className="text-slate-400">Export processed audio recordings in various formats</p>
      </div>

      {/* Export Options */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Package className="w-5 h-5" />
          Export Options
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            onClick={() => setExportType('individual')}
            className={`p-4 rounded-xl border-2 transition-all ${
              exportType === 'individual'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <FileAudio className="w-6 h-6 mb-2 mx-auto" />
            <h3 className="font-semibold text-center">Individual</h3>
            <p className="text-xs text-slate-400 text-center mt-1">Download single recordings</p>
          </button>

          <button
            onClick={() => setExportType('character')}
            className={`p-4 rounded-xl border-2 transition-all ${
              exportType === 'character'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <Package className="w-6 h-6 mb-2 mx-auto" />
            <h3 className="font-semibold text-center">By Character</h3>
            <p className="text-xs text-slate-400 text-center mt-1">All recordings for a character</p>
          </button>

          <button
            onClick={() => setExportType('episode')}
            className={`p-4 rounded-xl border-2 transition-all ${
              exportType === 'episode'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <Download className="w-6 h-6 mb-2 mx-auto" />
            <h3 className="font-semibold text-center">By Episode</h3>
            <p className="text-xs text-slate-400 text-center mt-1">Complete episode package</p>
          </button>
        </div>

        {exportType === 'character' && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Select Character</label>
            <select
              value={selectedCharacter?.id || ''}
              onChange={(e) => setSelectedCharacter(characters.find(c => c.id === e.target.value))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select a character...</option>
              {characters.map((char) => (
                <option key={char.id} value={char.id}>
                  {char.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {exportType === 'episode' && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Select Episode</label>
            <select
              value={selectedEpisode?.id || ''}
              onChange={(e) => setSelectedEpisode(episodes.find(ep => ep.id === e.target.value))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select an episode...</option>
              {episodes.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.production?.title} - Episode {ep.episode_number}: {ep.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          onClick={handleExport}
          disabled={isExporting || (exportType === 'character' && !selectedCharacter) || (exportType === 'episode' && !selectedEpisode)}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isExporting ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Exporting... {exportProgress}%
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              Export as MP3
            </>
          )}
        </button>
      </div>

      {/* Individual Recordings Download */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <FileAudio className="w-5 h-5" />
          Individual Recordings
        </h2>

        <IndividualRecordingsDownload onDownload={downloadRecording} />
      </div>
    </div>
  )
}

function IndividualRecordingsDownload({ onDownload }: { onDownload: (recording: any) => void }) {
  const [recordings, setRecordings] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadRecordings()
  }, [])

  const loadRecordings = async () => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select('*, dialogue_line:voice_dialogue_lines(*, character:voice_characters(*), episode:voice_episodes(*))')
      .in('status', ['saved', 'submitted', 'approved'])
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('Error loading recordings:', error)
    } else {
      setRecordings(data || [])
    }
    setIsLoading(false)
  }

  if (isLoading) {
    return <div className="text-center py-8 text-slate-400">Loading recordings...</div>
  }

  if (recordings.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        No approved recordings available for download
      </div>
    )
  }

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto">
      {recordings.map((recording) => (
        <div
          key={recording.id}
          className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
        >
          <div className="flex-1">
            <div className="font-medium text-sm">
              {recording.dialogue_line?.character?.name}
            </div>
            <div className="text-xs text-slate-400">
              {recording.dialogue_line?.episode?.title} • Version {recording.version_number}
            </div>
          </div>
          <button
            onClick={() => onDownload(recording)}
            className="p-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-lg transition-colors"
            title="Download"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
