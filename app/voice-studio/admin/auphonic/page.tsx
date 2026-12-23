'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Key, Plus, Trash2, CheckCircle, XCircle, Sparkles, RefreshCw } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface AuphonicKey {
  id: string
  label: string
  api_key_masked: string
  is_active: boolean
  priority: number
  last_error: string | null
  last_used_at: string | null
  created_at: string
}

export default function AuphonicKeysPage() {
  const [keys, setKeys] = useState<AuphonicKey[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [label, setLabel] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [priority, setPriority] = useState('1')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const loadKeys = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/voice-studio/admin/auphonic-keys')
      const data = await res.json()
      if (res.ok) {
        setKeys(data.keys || [])
      }
    } catch (err) {
      console.error('Failed to load keys:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadKeys()
  }, [])

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!label.trim() || !apiKey.trim()) return
    setSaving(true)
    setMessage(null)

    try {
      const res = await fetch('/api/voice-studio/admin/auphonic-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: label.trim(),
          api_key: apiKey.trim(),
          priority: Number(priority) || keys.length + 1,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setLabel('')
        setApiKey('')
        setPriority(String(keys.length + 2))
        setMessage({ type: 'success', text: 'Auphonic API key added!' })
        loadKeys()
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to add key' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to add key' })
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (item: AuphonicKey) => {
    await fetch('/api/voice-studio/admin/auphonic-keys', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, is_active: !item.is_active }),
    })
    loadKeys()
  }

  const deleteKey = async (id: string) => {
    if (!confirm('Delete this Auphonic API key?')) return
    await fetch(`/api/voice-studio/admin/auphonic-keys?id=${id}`, { method: 'DELETE' })
    loadKeys()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/voice-studio/admin" className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Admin
            </Link>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-emerald-400" />
              Auphonic Cloud AI Keys
            </h1>
            <p className="text-slate-400">
              Add multiple Auphonic API keys for automatic fallback (each free account includes 2 hours/month).
            </p>
          </div>
          <button
            onClick={loadKeys}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Add Key Form */}
        <form onSubmit={handleAddKey} className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-400" />
            Add Auphonic API Key
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Label (e.g. Account 1)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
            <input
              type="password"
              placeholder="Auphonic API Key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="md:col-span-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
            <input
              type="number"
              min="1"
              placeholder="Priority (1 = first)"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Keys are tried in priority order (1, 2, 3...). If one runs out of quota, the next active key is used automatically.
            </span>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg font-medium text-sm"
            >
              {saving ? 'Saving...' : 'Add Key'}
            </button>
          </div>
          {message && (
            <div className={`mt-4 p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
              {message.text}
            </div>
          )}
        </form>

        {/* Keys List */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Key className="w-5 h-5 text-amber-400" />
            Configured Keys ({keys.length})
          </h2>

          {isLoading ? (
            <p className="text-slate-400 text-sm">Loading keys...</p>
          ) : keys.length === 0 ? (
            <p className="text-slate-400 text-sm">No Auphonic keys added yet. Add your first key above.</p>
          ) : (
            <div className="space-y-3">
              {keys.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-900/60 border border-white/10 rounded-lg"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-xs rounded bg-slate-700 text-slate-200">
                        Priority #{item.priority}
                      </span>
                      <span className="font-semibold">{item.label}</span>
                      <span className="text-xs font-mono text-slate-400">{item.api_key_masked}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {item.last_used_at
                        ? `Last used: ${new Date(item.last_used_at).toLocaleString()}`
                        : 'Never used yet'}
                    </div>
                    {item.last_error && (
                      <div className="text-xs text-red-400 mt-1">Last error: {item.last_error}</div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleActive(item)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                        item.is_active
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {item.is_active ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {item.is_active ? 'Active' : 'Disabled'}
                    </button>
                    <button
                      onClick={() => deleteKey(item.id)}
                      className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg"
                      title="Delete key"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
