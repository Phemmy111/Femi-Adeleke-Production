import Link from 'next/link'
import { Mic, PlayCircle, Users, Shield } from 'lucide-react'

export default function VoiceStudioPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-6">
            <Mic className="w-10 h-10" />
          </div>
          <h1 className="text-5xl font-bold mb-4">Voice Studio</h1>
          <p className="text-2xl text-emerald-400 mb-2">Femi Adeleke Production</p>
          <p className="text-xl text-slate-400">Every Voice Tells a Story</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">For Volunteers</h2>
            <p className="text-slate-400 mb-6">
              Join our voice acting community. Record character dialogue for productions like ASÁN using your smartphone. 
              Professional audio mixing is handled by our production team.
            </p>
            <Link
              href="/voice-studio/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition-colors"
            >
              Register as Volunteer
            </Link>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">For Administrators</h2>
            <p className="text-slate-400 mb-6">
              Manage productions, episodes, characters, and dialogue. Assign volunteers, review recordings, 
              and apply professional audio mixing presets to create cinematic dialogue.
            </p>
            <Link
              href="/voice-studio/admin"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
            >
              Admin Dashboard
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-3">
              <PlayCircle className="w-5 h-5" />
            </div>
            <h3 className="font-semibold mb-2">Mobile Recording</h3>
            <p className="text-sm text-slate-400">
              Record dialogue directly on your smartphone while watching video clips
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center text-yellow-400 mb-3">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="font-semibold mb-2">Professional Mixing</h3>
            <p className="text-sm text-slate-400">
              Production team applies cinematic audio processing to all recordings
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-semibold mb-2">Character-Based</h3>
            <p className="text-sm text-slate-400">
              Get assigned to characters and see all their dialogue lines automatically
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
