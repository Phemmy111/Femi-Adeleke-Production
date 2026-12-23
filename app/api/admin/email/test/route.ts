import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { to } = body

    if (!to) {
      return NextResponse.json({ error: 'Email address is required' }, { status: 400 })
    }

    // Simple test email template
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Test Email - Femi Adeleke Production</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f172a; color: #ffffff;">
  <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #0a0f1a 0%, #1a1f2e 100%); padding: 40px 30px; text-align: center; border-bottom: 3px solid #d4af37;">
      <div style="font-size: 28px; font-weight: bold; color: #d4af37; margin-bottom: 8px;">
        FEMI ADELEKE PRODUCTION
      </div>
      <div style="font-size: 14px; color: #94a3b8; letter-spacing: 3px; text-transform: uppercase;">
        Every Voice Tells a Story
      </div>
    </div>

    <!-- Content -->
    <div style="padding: 40px 30px;">
      
      <!-- Success Banner -->
      <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 20px; border-radius: 12px; margin-bottom: 30px; text-align: center;">
        <div style="font-size: 48px; margin-bottom: 10px;">🧪</div>
        <h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #ffffff;">
          Test Email Successful
        </h1>
      </div>

      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 20px;">
        This is a test email from the Femi Adeleke Production Voice Studio platform.
      </p>

      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 30px;">
        If you're seeing this, your SMTP configuration is working correctly! 🎉
      </p>

      <!-- Details -->
      <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 30px;">
        <h2 style="margin: 0 0 20px 0; font-size: 18px; color: #d4af37; border-bottom: 1px solid rgba(212, 175, 55, 0.3); padding-bottom: 10px;">
          Email Configuration Details
        </h2>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">SMTP Host</div>
          <div style="font-size: 16px; color: #ffffff;">${process.env.SMTP_HOST || 'smtp.gmail.com'}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">SMTP Port</div>
          <div style="font-size: 16px; color: #ffffff;">${process.env.SMTP_PORT || '587'}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Secure</div>
          <div style="font-size: 16px; color: #ffffff;">${process.env.SMTP_SECURE === 'true' ? 'Yes (SSL/TLS)' : 'STARTTLS'}</div>
        </div>
        
        <div>
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Sent At</div>
          <div style="font-size: 16px; color: #cbd5e1;">${new Date().toLocaleString()}</div>
        </div>
      </div>

      <!-- Info -->
      <div style="background: rgba(212, 175, 55, 0.1); border-radius: 12px; padding: 25px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 10px;">✅</div>
        <p style="margin: 0; font-size: 15px; color: #d4af37; font-style: italic;">
          "Your email automation is ready to go!"
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background: #0a0f1a; padding: 30px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.1);">
      <div style="font-size: 14px; color: #94a3b8; margin-bottom: 10px;">
        © ${new Date().getFullYear()} Femi Adeleke Production. All rights reserved.
      </div>
      <div style="font-size: 12px; color: #64748b;">
        This is a test email. Please do not reply.
      </div>
    </div>
  </div>
</body>
</html>
    `

    // Send email
    const result = await sendEmail({
      to,
      subject: '🧪 Test Email - Femi Adeleke Production',
      html,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to send test email' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, messageId: result.messageId })
  } catch (error) {
    console.error('Test email error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
