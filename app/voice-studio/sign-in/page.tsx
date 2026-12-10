'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mic, ArrowRight, User, AlertCircle, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VolunteerSignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    if (!email && !phone) {
      setError('Please enter your email or phone number')
      setIsLoading(false)
      return
    }

    try {
      const res = await fetch('/api/voice-studio/profile/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          whatsapp_number: phone,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Profile not found')
        setIsLoading(false)
        return
      }

      if (data.status !== 'approved') {
        setError(`Your application is ${data.status}. Please contact the production team.`)
        setIsLoading(false)
        return
      }

      // Profile found and approved - store in session and redirect
      // For now, we'll use Clerk sign-in with the email
      setSuccess(true)
      setTimeout(() => {
        // Redirect to Clerk sign-in with the email pre-filled
        router.push(`/sign-in?redirect_url=/voice-studio/dashboard&identifier=${email}`)
      }, 1500)
    } catch (err) {
      setError('An error occurred. Please try again.')
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-6">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Profile Found!</h2>
          <p className="text-slate-400 mb-4">Redirecting to sign in...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-4">
            <Mic className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Voice Studio</h1>
          <p className="text-slate-400">Femi Adeleke Production</p>
          <p className="text-sm text-emerald-400 mt-1">Every Voice Tells a Story</p>
        </div>

        <div className="space-y-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-4">
              <User className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Volunteer Sign In</h2>
            <p className="text-sm text-slate-400 mb-4">
              Enter your email or phone number to access your dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="you@example.com"
              />
            </div>

            <div className="text-center text-sm text-slate-400">or</div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-2">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="+234 XXX XXX XXXX"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || (!email && !phone)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 disabled:cursor-not-allowed rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-emerald-500/25"
            >
              {isLoading ? (
                'Checking...'
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-sm text-slate-400 mt-6">
            <Link
              href="/voice-studio/register"
              className="text-emerald-400 hover:text-emerald-300 font-medium"
            >
              New volunteer? Register here
            </Link>
          </div>

          <div className="text-center text-xs text-slate-500 mt-4 space-y-2">
            <p>Enter either your email or phone number used during registration.</p>
            <Link
              href="/voice-studio"
              className="text-slate-400 hover:text-white"
            >
              ← Back to Voice Studio
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
