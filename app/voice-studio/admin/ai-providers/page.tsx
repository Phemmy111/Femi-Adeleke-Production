'use client'

import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, RefreshCw, Globe, Key, AlertTriangle, Activity, CheckCircle, XCircle, Download } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function AIProvidersPage() {
  const [providers, setProviders] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProvider, setEditingProvider] = useState<any>(null)
  const [isCheckingHealth, setIsCheckingHealth] = useState<string | null>(null)
  const [isFetchingModels, setIsFetchingModels] = useState(false)
  const [availableModels, setAvailableModels] = useState<string[]>([])

  const [formData, setFormData] = useState({
    internal_name: '',
    display_name: '',
    provider_type: 'groq',
    base_url: '',
    api_key: '',
    model: '',
    priority: 1,
    request_timeout_ms: 30000,
    is_active: true,
    is_fallback_provider: false,
    is_vision_fallback: false,
  })

  useEffect(() => {
    loadProviders()
  }, [])

  const loadProviders = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/voice-studio/ai-providers')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load providers')
      }

      setProviders(data || [])
    } catch (error) {
      console.error('Error loading providers:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      let response

      if (editingProvider) {
        response = await fetch(`/api/voice-studio/ai-providers/${editingProvider.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
      } else {
        response = await fetch('/api/voice-studio/ai-providers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save provider')
      }

      setShowModal(false)
      setEditingProvider(null)
      resetForm()
      loadProviders()
    } catch (error) {
      console.error('Error saving provider:', error)
      alert(error instanceof Error ? error.message : 'Failed to save provider')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this provider?')) return

    try {
      const response = await fetch(`/api/voice-studio/ai-providers/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete provider')
      }

      loadProviders()
    } catch (error) {
      console.error('Error deleting provider:', error)
      alert(error instanceof Error ? error.message : 'Failed to delete provider')
    }
  }

  const handleEdit = (provider: any) => {
    setEditingProvider(provider)
    setFormData({
      internal_name: provider.internal_name,
      display_name: provider.display_name,
      provider_type: provider.provider_type,
      base_url: provider.base_url || '',
      api_key: provider.api_key,
      model: provider.model,
      priority: provider.priority,
      request_timeout_ms: provider.request_timeout_ms || 30000,
      is_active: provider.is_active,
      is_fallback_provider: provider.is_fallback_provider,
      is_vision_fallback: provider.is_vision_fallback,
    })
    setShowModal(true)
  }

  const handleHealthCheck = async (provider: any) => {
    setIsCheckingHealth(provider.id)
    try {
      const response = await fetch('/api/voice-studio/ai-providers/health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId: provider.id }),
      })

      const data = await response.json()
      if (response.ok) {
        loadProviders()
      } else {
        alert(data.error || 'Health check failed')
      }
    } catch (error) {
      console.error('Health check error:', error)
      alert('Health check failed')
    } finally {
      setIsCheckingHealth(null)
    }
  }

  const resetForm = () => {
    setFormData({
      internal_name: '',
      display_name: '',
      provider_type: 'groq',
      base_url: '',
      api_key: '',
      model: '',
      priority: 1,
      request_timeout_ms: 30000,
      is_active: true,
      is_fallback_provider: false,
      is_vision_fallback: false,
    })
    setAvailableModels([])
  }

  const handleFetchModels = async () => {
    if (!formData.api_key) {
      alert('Please enter an API key first')
      return
    }

    setIsFetchingModels(true)
    try {
      const response = await fetch('/api/voice-studio/ai-providers/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerType: formData.provider_type,
          apiKey: formData.api_key,
          baseUrl: formData.base_url,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch models')
      }

      setAvailableModels(data.models || [])

      if (data.models && data.models.length > 0) {
        // Auto-select the first model
        setFormData({ ...formData, model: data.models[0] })
      }
    } catch (error) {
      console.error('Error fetching models:', error)
      alert(error instanceof Error ? error.message : 'Failed to fetch models')
    } finally {
      setIsFetchingModels(false)
    }
  }

  const openModal = () => {
    resetForm()
    setEditingProvider(null)
    setShowModal(true)
  }

  const getProviderTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      self_hosted: 'Self-Hosted (Ollama, vLLM)',
      groq: 'Groq',
      openrouter: 'OpenRouter',
      openai: 'OpenAI',
      google_gemini: 'Google Gemini',
      custom: 'OpenAI-Compatible Custom',
    }
    return labels[type] || type
  }

  const getHealthStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />
      case 'unhealthy':
        return <XCircle className="w-4 h-4 text-red-400" />
      default:
        return <AlertTriangle className="w-4 h-4 text-yellow-400" />
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">AI Providers</h1>
          <p className="text-slate-400">Manage AI model configurations and API keys with fallback support</p>
        </div>
        <button
          onClick={openModal}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Provider
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading providers...</div>
      ) : providers.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <Globe className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No AI Providers Configured</h3>
          <p className="text-slate-400 mb-4">
            Add AI providers to enable script analysis and other AI features
          </p>
          <button
            onClick={openModal}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-colors"
          >
            Add Your First Provider
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {providers.map((provider) => (
            <div
              key={provider.id}
              className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-emerald-500/30 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg">{provider.display_name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      provider.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'
                    }`}>
                      {provider.is_active ? 'Active' : 'Inactive'}
                    </span>
                    {provider.is_fallback_provider && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-500/20 text-orange-400">
                        Fallback
                      </span>
                    )}
                    {provider.is_vision_fallback && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400">
                        Vision Fallback
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-400 space-y-1">
                    <p>Type: {getProviderTypeLabel(provider.provider_type)}</p>
                    <p>Model: {provider.model}</p>
                    <p>Priority: {provider.priority} (Lower = Higher Priority)</p>
                    {provider.base_url && <p>Base URL: {provider.base_url}</p>}
                    {provider.last_health_check && (
                      <p>Last Check: {new Date(provider.last_health_check).toLocaleString()}</p>
                    )}
                    {provider.last_latency_ms && (
                      <p>Latency: {provider.last_latency_ms}ms</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 mr-2">
                    {getHealthStatusIcon(provider.health_status)}
                    <span className="text-sm text-slate-400 capitalize">{provider.health_status}</span>
                  </div>
                  <button
                    onClick={() => handleHealthCheck(provider)}
                    disabled={isCheckingHealth === provider.id}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Health Check"
                  >
                    {isCheckingHealth === provider.id ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleEdit(provider)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(provider.id)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingProvider ? 'Edit AI Provider' : 'Add AI Provider'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Display Name</label>
                <input
                  type="text"
                  value={formData.display_name}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  placeholder="e.g., Groq Primary"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Internal Name</label>
                <input
                  type="text"
                  value={formData.internal_name}
                  onChange={(e) => setFormData({ ...formData, internal_name: e.target.value })}
                  placeholder="e.g., groq-primary"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-xs text-slate-400 mt-1">Unique identifier for the provider</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Provider Type</label>
                <select
                  value={formData.provider_type}
                  onChange={(e) => setFormData({ ...formData, provider_type: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="groq" className="bg-slate-800 text-white">Groq</option>
                  <option value="openrouter" className="bg-slate-800 text-white">OpenRouter</option>
                  <option value="google_gemini" className="bg-slate-800 text-white">Google Gemini</option>
                  <option value="openai" className="bg-slate-800 text-white">OpenAI</option>
                  <option value="self_hosted" className="bg-slate-800 text-white">Self-Hosted (Ollama, vLLM)</option>
                  <option value="custom" className="bg-slate-800 text-white">OpenAI-Compatible Custom</option>
                </select>
              </div>

              {(formData.provider_type === 'self_hosted' || formData.provider_type === 'custom') && (
                <div>
                  <label className="block text-sm font-medium mb-2">Base URL</label>
                  <input
                    type="text"
                    value={formData.base_url}
                    onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
                    placeholder="e.g., http://localhost:11434/v1"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">API Key</label>
                <input
                  type="password"
                  value={formData.api_key}
                  onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                  placeholder="Enter API key"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Model</label>
                <div className="flex gap-2">
                  {availableModels.length > 0 ? (
                    <select
                      value={formData.model}
                      onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      className="flex-1 px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {availableModels.map((model) => (
                        <option key={model} value={model} className="bg-slate-800 text-white">
                          {model}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.model}
                      onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      placeholder="e.g., llama-3.3-70b-versatile"
                      className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  )}
                  <button
                    onClick={handleFetchModels}
                    disabled={isFetchingModels || !formData.api_key}
                    className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl transition-colors flex items-center gap-2"
                    title="Fetch available models"
                  >
                    {isFetchingModels ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1">Enter API key and click the download icon to fetch available models</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Priority (Lower = Higher)</label>
                  <input
                    type="number"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                    min="1"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Request Timeout (ms)</label>
                  <input
                    type="number"
                    value={formData.request_timeout_ms}
                    onChange={(e) => setFormData({ ...formData, request_timeout_ms: parseInt(e.target.value) })}
                    min="1000"
                    step="1000"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-5 h-5 rounded border-white/20 bg-white/10 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-sm">Enable as active provider</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_fallback_provider}
                    onChange={(e) => setFormData({ ...formData, is_fallback_provider: e.target.checked })}
                    className="w-5 h-5 rounded border-white/20 bg-white/10 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-sm">Enable as fallback provider</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_vision_fallback}
                    onChange={(e) => setFormData({ ...formData, is_vision_fallback: e.target.checked })}
                    className="w-5 h-5 rounded border-white/20 bg-white/10 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-sm">Use as vision fallback (for image analysis)</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-6 mt-6 border-t border-white/10">
              <button
                onClick={() => {
                  setShowModal(false)
                  setEditingProvider(null)
                  resetForm()
                }}
                className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
              >
                {editingProvider ? 'Update' : 'Add'} Provider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
