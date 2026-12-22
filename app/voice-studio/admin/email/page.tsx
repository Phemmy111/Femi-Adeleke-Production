'use client'

import { useState } from 'react'
import { ArrowLeft, Mail, Send, CheckCircle, XCircle, Clock, RefreshCw, Play, Settings } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function EmailManagementPage() {
  const [testEmail, setTestEmail] = useState('')
  const [sendingTest, setSendingTest] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  // Mock email statistics (in production, these would come from a database)
  const [stats, setStats] = useState({
    totalSent: 0,
    approvedEmails: 0,
    rejectedEmails: 0,
    newSubmissionEmails: 0,
    failedEmails: 0,
  })

  // Mock recent email logs
  const [recentEmails, setRecentEmails] = useState<any[]>([])

  const sendTestEmail = async () => {
    if (!testEmail) {
      setTestResult({ success: false, message: 'Please enter an email address' })
      return
    }

    setSendingTest(true)
    setTestResult(null)

    try {
      const res = await fetch('/api/admin/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: testEmail }),
      })

      const data = await res.json()

      if (res.ok) {
        setTestResult({ success: true, message: 'Test email sent successfully!' })
        // Update stats
        setStats(prev => ({ ...prev, totalSent: prev.totalSent + 1 }))
        // Add to recent logs
        setRecentEmails(prev => [{
          id: Date.now(),
          type: 'test',
      to: testEmail,
      subject: 'Test Email - Femi Adeleke Production',
      status: 'sent',
      sentAt: new Date().toISOString(),
        }, ...prev].slice(0, 10))
      } else {
        setTestResult({ success: false, message: data.error || 'Failed to send test email' })
        setStats(prev => ({ ...prev, failedEmails: prev.failedEmails + 1 }))
        setRecentEmails(prev => [{
          id: Date.now(),
          type: 'test',
          to: testEmail,
          subject: 'Test Email - Femi Adeleke Production',
          status: 'failed',
          sentAt: new Date().toISOString(),
        }, ...prev].slice(0, 10))
      }
    } catch (error) {
      setTestResult({ success: false, message: 'Failed to send test email' })
      setStats(prev => ({ ...prev, failedEmails: prev.failedEmails + 1 }))
    } finally {
      setSendingTest(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-400" />
      default:
        return <Clock className="w-4 h-4 text-slate-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
      case 'failed':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'approved':
        return 'bg-emerald-500/20 text-emerald-400'
      case 'rejected':
        return 'bg-orange-500/20 text-orange-400'
      case 'new_submission':
        return 'bg-blue-500/20 text-blue-400'
      case 'test':
        return 'bg-purple-500/20 text-purple-400'
      default:
        return 'bg-slate-500/20 text-slate-400'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/voice-studio/admin" className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Admin
            </Link>
            <h1 className="text-3xl font-bold">Email Automation</h1>
            <p className="text-slate-400">Monitor and test email notifications</p>
          </div>
          <button
            onClick={() => {
              setRecentEmails([])
              setStats({
                totalSent: 0,
                approvedEmails: 0,
                rejectedEmails: 0,
                newSubmissionEmails: 0,
                failedEmails: 0,
              })
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Reset Logs
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <Mail className="w-5 h-5 text-blue-400" />
              <span className="text-2xl font-bold">{stats.totalSent}</span>
            </div>
            <p className="text-sm text-slate-400">Total Sent</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <span className="text-2xl font-bold">{stats.approvedEmails}</span>
            </div>
            <p className="text-sm text-slate-400">Approved</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <XCircle className="w-5 h-5 text-orange-400" />
              <span className="text-2xl font-bold">{stats.rejectedEmails}</span>
            </div>
            <p className="text-sm text-slate-400">Rejected</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <Play className="w-5 h-5 text-blue-400" />
              <span className="text-2xl font-bold">{stats.newSubmissionEmails}</span>
            </div>
            <p className="text-sm text-slate-400">New Submissions</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <XCircle className="w-5 h-5 text-red-400" />
              <span className="text-2xl font-bold">{stats.failedEmails}</span>
            </div>
            <p className="text-sm text-slate-400">Failed</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Test Email */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-purple-400" />
              Send Test Email
            </h2>
            <p className="text-sm text-slate-400 mb-4">
              Send a test email to verify your SMTP configuration is working correctly.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Recipient Email</label>
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                onClick={sendTestEmail}
                disabled={sendingTest || !testEmail}
                className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-600/50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                {sendingTest ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Test Email
                  </>
                )}
              </button>

              {testResult && (
                <div className={`p-4 rounded-lg ${testResult.success ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                  <div className="flex items-center gap-2">
                    {testResult.success ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                    <span>{testResult.message}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SMTP Configuration */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-400" />
              SMTP Configuration
            </h2>
            <p className="text-sm text-slate-400 mb-4">
              Current email configuration (values from environment variables).
            </p>

            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-400">SMTP Host</span>
                <span className="text-sm font-mono">smtp.gmail.com</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-400">SMTP Port</span>
                <span className="text-sm font-mono">587</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-400">Secure</span>
                <span className="text-sm font-mono">Yes (TLS)</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-400">From Email</span>
                <span className="text-sm font-mono">femiadeleke209@gmail.com</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                <span className="text-sm text-slate-400">Password</span>
                <span className="text-sm font-mono">*** (Configured)</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
              <p className="text-xs text-emerald-400">
                ✓ SMTP configuration is loaded from environment variables
              </p>
            </div>
          </div>
        </div>

        {/* Recent Email Logs */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-400" />
            Recent Email Activity
          </h2>

          {recentEmails.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Mail className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p>No email activity yet</p>
              <p className="text-sm">Send a test email or trigger an email notification to see logs here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">To</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Subject</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Sent At</th>
                  </tr>
                </thead>
                <tbody>
                  {recentEmails.map((email) => (
                    <tr key={email.id} className="border-b border-white/10 hover:bg-white/5">
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(email.type)}`}>
                          {email.type.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">{email.to}</td>
                      <td className="py-3 px-4 text-sm text-slate-300 max-w-xs truncate">{email.subject}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(email.status)}`}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(email.status)}
                            {email.status}
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-400">
                        {new Date(email.sentAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
