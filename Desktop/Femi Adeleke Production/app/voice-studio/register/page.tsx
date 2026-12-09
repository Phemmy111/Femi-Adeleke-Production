'use client'

import { useState } from 'react'
import { redirect } from 'next/navigation'
import { createUserWithEmailAndPassword } from '@/app/(auth)/actions'
import { supabase } from '@/lib/supabase'
import { Mic, ArrowRight, CheckCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const signUpResult = await createUserWithEmailAndPassword(email, password)

      if (signUpResult.error) {
        setError(signUpResult.error)
        setIsLoading(false)
        return
      }

      const userId = signUpResult.data?.user?.id

      if (!userId) {
        setError('Failed to create user account')
        setIsLoading(false)
        return
      }

      const { error: profileError } = await supabase
        .from('voice_profiles')
        .insert({
          clerk_user_id: userId,
          full_name: fullName,
          email: email,
          whatsapp_number: whatsappNumber || null,
        })

      if (profileError) {
        console.error('Profile creation error:', profileError)
        setError('Account created but profile setup failed. Please contact support.')
        setIsLoading(false)
        return
      }

      setSuccess(true)

      setTimeout(() => {
        redirect('/voice-studio/dashboard')
      }, 2000)

    } catch (err) {
      console.error('Registration error:', err)
      setError('An unexpected error occurred. Please try again.')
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
          <h2 className="text-2xl font-bold mb-2">Registration Successful!</h2>
          <p className="text-slate-400 mb-4">Welcome to Femi Adeleke Production Voice Studio</p>
          <p className="text-sm text-slate-500">Redirecting to dashboard...</p>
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
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="Enter your full name"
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
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="you@example.com"
            />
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
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="+234 XXX XXX XXXX"
            />
            <p className="text-xs text-slate-500 mt-1">
              Optional but recommended for communication
            </p>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-2">
              Password *
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              placeholder="Min. 8 characters"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25"
          >
            {isLoading ? (
              'Creating Account...'
            ) : (
              <>
                Create Account
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400 mt-6">
          Already have an account?{' '}
          <a
            href="/sign-in?redirect_url=/voice-studio/dashboard"
            className="text-emerald-400 hover:text-emerald-300 font-medium"
          >
            Sign in
          </a>
        </div>

        <div className="text-center text-xs text-slate-500 mt-4">
          By registering, you agree to volunteer for Femi Adeleke Production projects.
          An administrator will assign you to characters before recording tasks become available.
        </div>
      </div>
    </div>
  )
}
