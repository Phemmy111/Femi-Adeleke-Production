'use client'

import { useState, useEffect } from 'react'
import { Upload, FileText, Sparkles, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function ScriptAnalysisPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [useAI, setUseAI] = useState(false)
  const [productions, setProductions] = useState<any[]>([])
  const [selectedProduction, setSelectedProduction] = useState<string>('')
  const [newProductionName, setNewProductionName] = useState('')
  const [episodes, setEpisodes] = useState<any[]>([])
  const [selectedEpisode, setSelectedEpisode] = useState<string>('')
  const [newEpisodeName, setNewEpisodeName] = useState('')

  useEffect(() => {
    loadProductions()
  }, [])

  useEffect(() => {
    if (selectedProduction) {
      loadEpisodes(selectedProduction)
    } else {
      setEpisodes([])
      setSelectedEpisode('')
    }
  }, [selectedProduction])

  const loadProductions = async () => {
    try {
      const response = await fetch('/api/voice-studio/productions')
      const data = await response.json()
      if (response.ok) {
        setProductions(data || [])
      }
    } catch (error) {
      console.error('Error loading productions:', error)
    }
  }

  const loadEpisodes = async (productionId: string) => {
    try {
      const response = await fetch(`/api/voice-studio/productions/${productionId}/episodes`)
      const data = await response.json()
      if (response.ok) {
        setEpisodes(data || [])
      }
    } catch (error) {
      console.error('Error loading episodes:', error)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setError(null)
      setAnalysisResult(null)
    }
  }

  const handleAnalyze = async () => {
    if (!file) return

    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('action', 'analyze')
      formData.append('useAI', useAI.toString())

      const response = await fetch('/api/voice-studio/script-analysis', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze script')
      }

      setAnalysisResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleImport = async () => {
    if (!file || !analysisResult) return

    if (!selectedProduction && !newProductionName) {
      alert('Please select an existing production or enter a new production name')
      return
    }

    setIsAnalyzing(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('action', 'import')
      formData.append('useAI', useAI.toString())
      if (selectedProduction) {
        formData.append('productionId', selectedProduction)
      }
      if (newProductionName) {
        formData.append('newProductionName', newProductionName)
      }
      if (selectedEpisode) {
        formData.append('episodeId', selectedEpisode)
      }
      if (newEpisodeName) {
        formData.append('newEpisodeName', newEpisodeName)
      }

      const response = await fetch('/api/voice-studio/script-analysis', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to import to database')
      }

      setAnalysisResult(data)
      alert('Import completed successfully!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">AI Script Analysis</h1>
        <p className="text-slate-400">
          Upload a script file and let AI automatically extract characters, episodes, scenes, and dialogue lines
        </p>
      </div>

      {/* Production Selection */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-4">Select Production</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Existing Production</label>
            <select
              value={selectedProduction}
              onChange={(e) => {
                setSelectedProduction(e.target.value)
                setNewProductionName('')
              }}
              className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">-- Select a production --</option>
              {productions.map((prod) => (
                <option key={prod.id} value={prod.id} className="bg-slate-800 text-white">
                  {prod.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-white/10"></div>
            <span className="text-sm text-slate-400">or create new</span>
            <div className="flex-1 h-px bg-white/10"></div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">New Production Name</label>
            <input
              type="text"
              value={newProductionName}
              onChange={(e) => {
                setNewProductionName(e.target.value)
                setSelectedProduction('')
              }}
              placeholder="e.g., ASÁN (VANITY)"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Episode Selection */}
      {selectedProduction && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4">Select Episode</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Existing Episode</label>
              <select
                value={selectedEpisode}
                onChange={(e) => {
                  setSelectedEpisode(e.target.value)
                  setNewEpisodeName('')
                }}
                className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">-- Select an episode --</option>
                {episodes.map((ep) => (
                  <option key={ep.id} value={ep.id} className="bg-slate-800 text-white">
                    Episode {ep.episode_number}: {ep.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-px bg-white/10"></div>
              <span className="text-sm text-slate-400">or create new</span>
              <div className="flex-1 h-px bg-white/10"></div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">New Episode Name</label>
              <input
                type="text"
                value={newEpisodeName}
                onChange={(e) => {
                  setNewEpisodeName(e.target.value)
                  setSelectedEpisode('')
                }}
                placeholder="e.g., Episode 1: THE NIGHT OF BLOOD"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Upload Section */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
        <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-emerald-500/50 transition-colors">
          <input
            type="file"
            id="script-upload"
            accept=".txt"
            onChange={handleFileSelect}
            className="hidden"
          />
          <label
            htmlFor="script-upload"
            className="cursor-pointer flex flex-col items-center gap-4"
          >
            <div className="w-16 h-16 bg-emerald-600/20 rounded-full flex items-center justify-center">
              <Upload className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <p className="text-lg font-medium mb-1">
                {file ? file.name : 'Click to upload script file'}
              </p>
              <p className="text-sm text-slate-400">
                Supports .txt (Plain Text) files only
              </p>
            </div>
          </label>
        </div>

        {file && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-slate-400">{(file.size / 1024).toFixed(2)} KB</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg">
              <input
                type="checkbox"
                id="use-ai"
                checked={useAI}
                onChange={(e) => setUseAI(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 bg-white/10 text-emerald-600 focus:ring-emerald-500"
              />
              <label htmlFor="use-ai" className="flex-1">
                <p className="font-medium">Use AI for Analysis</p>
                <p className="text-sm text-slate-400">
                  AI will use Gemini, OpenRouter, or Groq for more accurate extraction (recommended for Yoruba characters)
                </p>
              </label>
            </div>

            {!useAI && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                <p className="text-sm text-yellow-400">
                  ⚠️ Manual parser may miss some characters. For best results with Yoruba characters (GBỌ́LÁHÀN, Ọ̀TÚN, ABẸFẸ́LẸ̀, OMỌ́LABÀKẸ́, BÀBÁ TẸ́WỌ́GBÁFÀ), use AI analysis.
                </p>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {useAI ? 'Analyzing with AI...' : 'Analyzing...'}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {useAI ? 'Analyze with AI' : 'Analyze Script'}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-400">Analysis Failed</p>
            <p className="text-sm text-red-300 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Results Display */}
      {analysisResult && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-bold">Analysis Complete</h2>
            </div>
            {analysisResult.aiUsed && (
              <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-full text-sm">
                <Sparkles className="w-4 h-4" />
                AI Used: {analysisResult.aiProvider || 'Auto'}
              </div>
            )}
            {analysisResult.manualParserFallback && (
              <div className="flex items-center gap-2 px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm">
                Manual Parser Fallback
              </div>
            )}
          </div>

          {analysisResult.scriptTruncated && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
              <p className="text-sm text-yellow-400">
                ⚠️ Script was truncated to 10,000 characters to fit within AI token limits. For full analysis, consider splitting the script into smaller parts or using a model with higher token limits.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-sm text-slate-400 mb-1">Production</p>
              <p className="text-2xl font-bold">{analysisResult.production || 'N/A'}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-sm text-slate-400 mb-1">Episodes</p>
              <p className="text-2xl font-bold">{analysisResult.episodes?.length || 0}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-sm text-slate-400 mb-1">Characters</p>
              <p className="text-2xl font-bold">{analysisResult.characters?.length || 0}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-sm text-slate-400 mb-1">Dialogue Lines</p>
              <p className="text-2xl font-bold">{analysisResult.dialogueLines?.length || 0}</p>
            </div>
          </div>

          {/* Characters */}
          {analysisResult.characters && analysisResult.characters.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Characters Found</h3>
              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex flex-wrap gap-2">
                  {analysisResult.characters.map((char: any, idx: number) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-emerald-600/20 text-emerald-400 rounded-full text-sm"
                    >
                      {char.name}
                      {char.isNew && ' (new)'}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Episodes */}
          {analysisResult.episodes && analysisResult.episodes.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Episodes</h3>
              <div className="space-y-2">
                {analysisResult.episodes.map((ep: any, idx: number) => (
                  <div key={idx} className="bg-white/5 rounded-lg p-4">
                    <p className="font-medium">Episode {ep.number}: {ep.title}</p>
                    <p className="text-sm text-slate-400">{ep.scenes} scenes • {ep.dialogueLines} dialogue lines</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dialogue Lines */}
          {analysisResult.dialogueLines && analysisResult.dialogueLines.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Dialogue Lines ({analysisResult.dialogueLines.length})</h3>
              <div className="bg-white/5 rounded-lg p-4 max-h-96 overflow-y-auto space-y-3">
                {analysisResult.dialogueLines.map((line: any, idx: number) => (
                  <div key={idx} className="border-b border-white/10 pb-3 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-emerald-400">{line.character}</span>
                      {line.episode && <span className="text-xs text-slate-400">Ep {line.episode}</span>}
                      {line.scene && <span className="text-xs text-slate-400">Scene {line.scene}</span>}
                    </div>
                    <div className="space-y-1 text-sm">
                      <p className="text-slate-300">
                        <span className="text-slate-500">Yoruba:</span> {line.yoruba}
                      </p>
                      <p className="text-slate-300">
                        <span className="text-slate-500">English:</span> {line.english}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Import Button */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => window.location.reload()}
              className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
            >
              Upload Another Script
            </button>
            <button
              onClick={handleImport}
              disabled={isAnalyzing}
              className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Importing...
                </>
              ) : (
                'Import to Database'
              )}
            </button>
          </div>

          {/* Import Summary */}
          {analysisResult.importResult?.summary && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
              <h3 className="font-medium text-emerald-400 mb-2">Import Summary</h3>
              <div className="text-sm text-emerald-300 space-y-1">
                <p>• Characters created: {analysisResult.importResult.summary.charactersCreated}</p>
                <p>• Characters reused (already existed): {analysisResult.importResult.summary.charactersReused}</p>
                <p>• Dialogue lines created: {analysisResult.importResult.summary.dialogueLinesCreated}</p>
                <p>• Dialogue lines skipped (duplicates): {analysisResult.importResult.summary.dialogueLinesSkipped}</p>
              </div>
            </div>
          )}

          {/* Debug Log */}
          {analysisResult.importResult?.debugLog && analysisResult.importResult.debugLog.length > 0 && (
            <div className="bg-slate-700/30 border border-slate-600/30 rounded-xl p-4">
              <h3 className="font-medium text-slate-300 mb-2">Debug Log</h3>
              <div className="text-xs text-slate-400 space-y-1 max-h-60 overflow-y-auto font-mono">
                {analysisResult.importResult.debugLog.map((log: string, idx: number) => (
                  <div key={idx}>{log}</div>
                ))}
              </div>
            </div>
          )}

          {/* Import Errors */}
          {analysisResult.importResult?.errors && analysisResult.importResult.errors.length > 0 && (
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
              <h3 className="font-medium text-orange-400 mb-2">Import Warnings/Errors</h3>
              <ul className="text-sm text-orange-300 space-y-1">
                {analysisResult.importResult.errors.map((err: string, idx: number) => (
                  <li key={idx}>• {err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
