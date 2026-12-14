'use client'

import { Construction } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function AudioProfilesPage() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Character Audio Profiles</h1>
        <p className="text-slate-400">Assign default mixing profiles to characters</p>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
        <Construction className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-medium text-blue-300 mb-1">Supabase Connection Required</p>
          <p className="text-blue-200/70">
            Character audio profile management requires Supabase connection. This feature will be available after environment configuration.
          </p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
        <Construction className="w-16 h-16 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Audio Profiles Coming Soon</h3>
        <p className="text-slate-400">
          This feature allows you to assign default mixing presets to specific characters, ensuring consistent audio processing across all their dialogue lines.
        </p>
      </div>
    </div>
  )
}
