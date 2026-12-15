'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, ArrowRight, CheckCircle, UserPlus, Clock, AlertCircle, LayoutDashboard, Search, X } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function RegisterPage() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [checkingProfile, setCheckingProfile] = useState(true)
  const [showStatusLookup, setShowStatusLookup] = useState(false)
  const [lookupEmail, setLookupEmail] = useState('')
  const [lookupPhone, setLookupPhone] = useState('')
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const [lookupResult, setLookupResult] = useState<any>(null)
  const [registeringAnother, setRegisteringAnother] = useState(false)

  useEffect(() => {
    if (userId && user) {
      setEmail(user?.emailAddresses?.[0]?.emailAddress || '')
      checkProfile()
    } else {
      setCheckingProfile(false)
    }
  }, [userId, user])

  const checkProfile = async () => {
    try {
      const res = await fetch(`/api/voice-studio/profile?userId=${userId}`)
      const data = await res.json()
      if (res.ok && data.profile) {
        setProfile(data.profile)
      }
    } catch (error) {
      console.error('Failed to check profile:', error)
    } finally {
      setCheckingProfile(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/voice-studio/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clerk_user_id: registeringAnother ? null : userId, // Don't link to current user when registering another
          full_name: fullName,
          email: email,
          whatsapp_number: whatsappNumber || null,
          registered_by: registeringAnother ? userId : null, // Track who registered this person
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        setError(errorData.error || 'Failed to create profile')
        setIsLoading(false)
        return
      }

      setSuccess(true)
      setTimeout(() => {
        if (registeringAnother) {
          // Reset form to register another person
          setSuccess(false)
          setFullName('')
          setEmail('')
          setWhatsappNumber('')
          setIsLoading(false)
        } else {
          router.push('/voice-studio/dashboard')
        }
      }, 2000)
    } catch (err) {
      console.error('Profile creation error:', err)
      setError('An unexpected error occurred. Please try again.')
      setIsLoading(false)
    }
  }

  const handleRegisterAnother = () => {
    setRegisteringAnother(true)
    setProfile(null) // Clear profile to show registration form
    setFullName('')
    setEmail('')
    setWhatsappNumber('')
  }

  const handleStatusLookup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLookupError('')
    setLookupResult(null)
    setLookupLoading(true)

    try {
      const res = await fetch('/api/voice-studio/profile/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: lookupEmail,
          whatsapp_number: lookupPhone,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setLookupError(data.error || 'Failed to find registration')
      } else {
        setLookupResult(data)
      }
    } catch (err) {
      setLookupError('An error occurred. Please try again.')
    } finally {
      setLookupLoading(false)
    }
  }

  if (checkingProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Checking your profile...</p>
        </div>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-4">
            <UserPlus className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
          <p className="text-slate-400 mb-4">Please sign in to complete your volunteer registration</p>
          <Link
            href="/sign-up?redirect_url=/voice-studio/register"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            Sign Up / Sign In
          </Link>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-6">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Registration Successful!</h2>
          <p className="text-slate-400 mb-4">Welcome to Femi Adeleke Production Voice Studio</p>
          <p className="text-sm text-slate-500">Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  // User has a profile - show status
  if (profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-6">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold mb-2">You're Already Registered</h2>
            <p className="text-slate-400 mb-4">
              Welcome back, {profile.full_name}!
            </p>

            {profile.status === 'pending' && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <span className="text-yellow-400 font-semibold">Application Pending</span>
                </div>
                <p className="text-sm text-slate-400">
                  Your application is being reviewed by the production team. You'll be notified once approved.
                </p>
              </div>
            )}

            {profile.status === 'approved' && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-400 font-semibold">Application Approved</span>
                </div>
                <p className="text-sm text-slate-400">
                  Your account is active and ready to use.
                </p>
              </div>
            )}

            {profile.status === 'rejected' && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <span className="text-red-400 font-semibold">Application Not Approved</span>
                </div>
                <p className="text-sm text-slate-400">
                  If you believe this is an error, please contact the production team.
                </p>
              </div>
            )}

            <div className="space-y-3">
              <Link
                href="/voice-studio/dashboard"
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                Go to Dashboard
              </Link>
              <button
                onClick={handleRegisterAnother}
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black rounded-lg font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Register Another Person
              </button>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/voice-studio"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Return to Voice Studio Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // New user - show registration form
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
          {registeringAnother && (
            <div className="mt-4 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
              <p className="text-sm text-amber-400">
                Registering on behalf of: {user?.fullName || user?.emailAddresses?.[0]?.emailAddress}
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="fullName" className="block text-sm font-medium mb-2">
              Full Name *
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder={registeringAnother ? "Enter their full name" : "Enter your full name"}
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2">
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="you@example.com"
            />
            <p className="text-xs text-slate-500 mt-1">
              This will be used for communication and account verification
            </p>
          </div>

          <div>
            <label htmlFor="whatsappNumber" className="block text-sm font-medium mb-2">
              WhatsApp Number
            </label>
            <input
              id="whatsappNumber"
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="+234 XXX XXX XXXX"
            />
            <p className="text-xs text-slate-500 mt-1">
              Optional but recommended for communication
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25"
          >
            {isLoading ? (
              'Creating Profile...'
            ) : (
              <>
                {registeringAnother ? 'Complete Registration' : 'Complete Registration'}
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          {registeringAnother && (
            <button
              type="button"
              onClick={() => {
                setRegisteringAnother(false)
                checkProfile()
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-xl transition-all duration-200"
            >
              Cancel
            </button>
          )}
        </form>

        <div className="text-center text-xs text-slate-500 mt-4">
          By registering, you agree to volunteer for Femi Adeleke Production projects.
          An administrator will review your application before you can start recording.
        </div>

        <div className="text-center mt-4 pt-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => setShowStatusLookup(true)}
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Already registered? Check your status
          </button>
          <div>
            <Link
              href="/voice-studio/sign-in"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Sign in to your account
            </Link>
          </div>
        </div>
      </div>

      {/* Status Lookup Modal */}
      {showStatusLookup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Check Your Status</h3>
              <button
                onClick={() => {
                  setShowStatusLookup(false)
                  setLookupResult(null)
                  setLookupError('')
                  setLookupEmail('')
                  setLookupPhone('')
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStatusLookup} className="space-y-4">
              <div>
                <label htmlFor="lookupEmail" className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <input
                  id="lookupEmail"
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="lookupPhone" className="block text-sm font-medium mb-2">
                  WhatsApp Number
                </label>
                <input
                  id="lookupPhone"
                  type="tel"
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="+234 XXX XXX XXXX"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Enter either email or phone number
                </p>
              </div>

              {lookupError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
                  {lookupError}
                </div>
              )}

              {lookupResult && (
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <p className="font-semibold mb-2">{lookupResult.full_name}</p>
                  <p className="text-sm text-slate-400 mb-3">{lookupResult.email}</p>

                  {lookupResult.status === 'pending' && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-400 font-semibold text-sm">Pending</span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Your application is being reviewed
                      </p>
                    </div>
                  )}

                  {lookupResult.status === 'approved' && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold text-sm">Approved</span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Your account is active. Please sign in to access your dashboard.
                      </p>
                    </div>
                  )}

                  {lookupResult.status === 'rejected' && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle className="w-4 h-4 text-red-400" />
                        <span className="text-red-400 font-semibold text-sm">Not Approved</span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Contact the production team for more information
                      </p>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={lookupLoading || (!lookupEmail && !lookupPhone)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
              >
                {lookupLoading ? (
                  'Searching...'
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Check Status
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
