function getAppUrl(baseUrl?: string) {
  const url = baseUrl || process.env.NEXT_PUBLIC_APP_URL || 'https://femi-adeleke-production.vercel.app'
  return url.replace(/\/+$/, '')
}

function wrapEmailLayout({
  title,
  accentColor,
  badgeLabel,
  headline,
  bodyHtml,
  ctaText,
  ctaUrl,
  baseUrl,
}: {
  title: string
  accentColor: string
  badgeLabel: string
  headline: string
  bodyHtml: string
  ctaText: string
  ctaUrl: string
  baseUrl?: string
}) {
  const appUrl = getAppUrl(baseUrl)
  const logoUrl = `${appUrl}/images/logo.png`
  const fullCtaUrl = ctaUrl.startsWith('http') ? ctaUrl : `${appUrl}${ctaUrl}`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Femi Adeleke Production</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1120;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;color:#e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b1120;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#111827;border:1px solid rgba(212,175,55,0.25);border-radius:16px;overflow:hidden;">
          <!-- Header with Logo -->
          <tr>
            <td style="background:linear-gradient(135deg,#090d16 0%,#161f33 100%);padding:32px 28px;text-align:center;border-bottom:2px solid #d4af37;">
              <a href="${appUrl}" style="text-decoration:none;">
                <img src="${logoUrl}" alt="Femi Adeleke Production" width="72" height="72" style="display:block;margin:0 auto 14px auto;border-radius:12px;object-fit:contain;" />
              </a>
              <div style="font-size:22px;font-weight:700;letter-spacing:1.5px;color:#d4af37;margin-bottom:4px;">
                FEMI ADELEKE PRODUCTION
              </div>
              <div style="font-size:11px;color:#94a3b8;letter-spacing:3px;text-transform:uppercase;">
                Every Voice Tells a Story
              </div>
            </td>
          </tr>

          <!-- Status Banner -->
          <tr>
            <td style="padding:28px 28px 0 28px;">
              <div style="background-color:${accentColor};border-radius:12px;padding:18px 20px;text-align:center;">
                <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,0.9);margin-bottom:6px;">
                  ${badgeLabel}
                </div>
                <h1 style="margin:0;font-size:21px;line-height:1.3;font-weight:700;color:#ffffff;">
                  ${headline}
                </h1>
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}

              <!-- CTA Button -->
              <div style="text-align:center;margin:30px 0 8px 0;">
                <a href="${fullCtaUrl}" style="display:inline-block;background:linear-gradient(135deg,#d4af37 0%,#b8962e 100%);color:#0a0f1a;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:15px;">
                  ${ctaText}
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#090d16;padding:24px 28px;text-align:center;border-top:1px solid rgba(255,255,255,0.08);">
              <div style="margin-bottom:10px;font-size:13px;">
                <a href="${appUrl}" style="color:#d4af37;text-decoration:none;margin:0 10px;">Website</a>
                <span style="color:#475569;">•</span>
                <a href="${appUrl}/voice-studio/dashboard" style="color:#d4af37;text-decoration:none;margin:0 10px;">Voice Studio</a>
                <span style="color:#475569;">•</span>
                <a href="${appUrl}/contact" style="color:#d4af37;text-decoration:none;margin:0 10px;">Contact</a>
              </div>
              <div style="font-size:12px;color:#94a3b8;margin-bottom:4px;">
                © ${new Date().getFullYear()} Femi Adeleke Production. All rights reserved.
              </div>
              <div style="font-size:11px;color:#64748b;">
                This is an automated notification from the Voice Studio platform.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function generateSubmissionApprovedEmail({
  volunteerName,
  characterName,
  productionTitle,
  episodeTitle,
  yorubaDialogue,
  englishInterpretation,
  adminComments,
  baseUrl,
}: {
  volunteerName: string
  characterName: string
  productionTitle: string
  episodeTitle: string
  yorubaDialogue: string
  englishInterpretation: string
  adminComments?: string
  baseUrl?: string
}) {
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#e2e8f0;margin:0 0 16px 0;">
      Dear <strong style="color:#d4af37;">${volunteerName}</strong>,
    </p>
    <p style="font-size:15px;line-height:1.6;color:#cbd5e1;margin:0 0 24px 0;">
      Great news! Your voice recording for <strong style="color:#d4af37;">${characterName}</strong> has been approved by our production team.
    </p>

    <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.25);border-radius:10px;padding:20px;margin-bottom:20px;">
      <div style="font-size:13px;font-weight:700;color:#d4af37;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px;">
        Recording Details
      </div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Production:</span> <strong style="color:#ffffff;">${productionTitle}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Episode:</span> <strong style="color:#ffffff;">${episodeTitle}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Character:</span> <strong style="color:#d4af37;">${characterName}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Yoruba Dialogue:</span> <em style="color:#ffffff;">"${yorubaDialogue}"</em></div>
      <div style="font-size:14px;"><span style="color:#94a3b8;">English Interpretation:</span> <span style="color:#cbd5e1;">"${englishInterpretation}"</span></div>
    </div>

    ${adminComments ? `
    <div style="background:rgba(16,185,129,0.1);border-left:4px solid #10b981;border-radius:8px;padding:16px;margin-bottom:16px;">
      <div style="font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Admin Feedback</div>
      <div style="font-size:14px;color:#e2e8f0;line-height:1.6;">${adminComments}</div>
    </div>` : ''}
  `

  return wrapEmailLayout({
    title: 'Recording Approved',
    accentColor: '#059669',
    badgeLabel: 'Submission Approved',
    headline: 'Your Voice Recording Has Been Approved',
    bodyHtml,
    ctaText: 'View Your Submissions',
    ctaUrl: '/voice-studio/submissions',
    baseUrl,
  })
}

export function generateSubmissionRejectedEmail({
  volunteerName,
  characterName,
  productionTitle,
  episodeTitle,
  yorubaDialogue,
  englishInterpretation,
  adminComments,
  voiceFeedbackUrl,
  baseUrl,
}: {
  volunteerName: string
  characterName: string
  productionTitle: string
  episodeTitle: string
  yorubaDialogue: string
  englishInterpretation: string
  adminComments?: string
  voiceFeedbackUrl?: string
  baseUrl?: string
}) {
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#e2e8f0;margin:0 0 16px 0;">
      Dear <strong style="color:#d4af37;">${volunteerName}</strong>,
    </p>
    <p style="font-size:15px;line-height:1.6;color:#cbd5e1;margin:0 0 24px 0;">
      Thank you for submitting your recording for <strong style="color:#d4af37;">${characterName}</strong>. Our production team has reviewed it and requested a retake.
    </p>

    <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.25);border-radius:10px;padding:20px;margin-bottom:20px;">
      <div style="font-size:13px;font-weight:700;color:#d4af37;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px;">
        Recording Details
      </div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Production:</span> <strong style="color:#ffffff;">${productionTitle}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Episode:</span> <strong style="color:#ffffff;">${episodeTitle}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Character:</span> <strong style="color:#d4af37;">${characterName}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Yoruba Dialogue:</span> <em style="color:#ffffff;">"${yorubaDialogue}"</em></div>
      <div style="font-size:14px;"><span style="color:#94a3b8;">English Interpretation:</span> <span style="color:#cbd5e1;">"${englishInterpretation}"</span></div>
    </div>

    ${adminComments ? `
    <div style="background:rgba(245,158,11,0.1);border-left:4px solid #f59e0b;border-radius:8px;padding:16px;margin-bottom:16px;">
      <div style="font-size:11px;font-weight:700;color:#f59e0b;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Director Notes</div>
      <div style="font-size:14px;color:#e2e8f0;line-height:1.6;">${adminComments}</div>
    </div>` : ''}

    ${voiceFeedbackUrl ? `
    <div style="background:rgba(59,130,246,0.1);border-left:4px solid #3b82f6;border-radius:8px;padding:16px;margin-bottom:16px;">
      <div style="font-size:11px;font-weight:700;color:#60a5fa;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Voice Feedback Included</div>
      <div style="font-size:14px;color:#e2e8f0;margin-bottom:8px;">The director recorded audio feedback for this line:</div>
      <a href="${voiceFeedbackUrl}" style="color:#60a5fa;font-weight:600;text-decoration:underline;">Listen to Director Voice Feedback</a>
    </div>` : ''}
  `

  return wrapEmailLayout({
    title: 'Retake Requested',
    accentColor: '#d97706',
    badgeLabel: 'Retake Requested',
    headline: 'Please Re-record This Dialogue Line',
    bodyHtml,
    ctaText: 'Record New Take',
    ctaUrl: '/voice-studio/record',
    baseUrl,
  })
}

export function generateNewSubmissionEmail({
  adminName,
  volunteerName,
  characterName,
  productionTitle,
  episodeTitle,
  yorubaDialogue,
  submittedAt,
  baseUrl,
}: {
  adminName: string
  volunteerName: string
  characterName: string
  productionTitle: string
  episodeTitle: string
  yorubaDialogue: string
  submittedAt: string
  baseUrl?: string
}) {
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#e2e8f0;margin:0 0 16px 0;">
      Hello <strong style="color:#d4af37;">${adminName}</strong>,
    </p>
    <p style="font-size:15px;line-height:1.6;color:#cbd5e1;margin:0 0 24px 0;">
      <strong style="color:#d4af37;">${volunteerName}</strong> has submitted a new voice recording for review.
    </p>

    <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.25);border-radius:10px;padding:20px;">
      <div style="font-size:13px;font-weight:700;color:#d4af37;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px;">
        Submission Details
      </div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Voice Actor:</span> <strong style="color:#ffffff;">${volunteerName}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Production:</span> <strong style="color:#ffffff;">${productionTitle}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Episode:</span> <strong style="color:#ffffff;">${episodeTitle}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Character:</span> <strong style="color:#d4af37;">${characterName}</strong></div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Yoruba Dialogue:</span> <em style="color:#ffffff;">"${yorubaDialogue}"</em></div>
      <div style="font-size:14px;"><span style="color:#94a3b8;">Submitted At:</span> <span style="color:#cbd5e1;">${new Date(submittedAt).toLocaleString()}</span></div>
    </div>
  `

  return wrapEmailLayout({
    title: 'New Voice Submission',
    accentColor: '#2563eb',
    badgeLabel: 'New Submission',
    headline: 'A New Voice Recording Needs Review',
    bodyHtml,
    ctaText: 'Review Submission',
    ctaUrl: '/voice-studio/admin/submissions',
    baseUrl,
  })
}

export function generateNewVolunteerEmail({
  volunteerName,
  email,
  whatsappNumber,
  gender,
  voiceType,
  experience,
  registeredAt,
  baseUrl,
}: {
  volunteerName: string
  email?: string
  whatsappNumber?: string
  gender?: string
  voiceType?: string
  experience?: string
  registeredAt: string
  baseUrl?: string
}) {
  const bodyHtml = `
    <p style="font-size:15px;line-height:1.6;color:#e2e8f0;margin:0 0 16px 0;">
      Hello <strong style="color:#d4af37;">Admin</strong>,
    </p>
    <p style="font-size:15px;line-height:1.6;color:#cbd5e1;margin:0 0 24px 0;">
      A new voice actor has registered on the <strong style="color:#d4af37;">Femi Adeleke Production</strong> Voice Studio platform and is awaiting approval.
    </p>

    <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.25);border-radius:10px;padding:20px;">
      <div style="font-size:13px;font-weight:700;color:#d4af37;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px;">
        Applicant Details
      </div>
      <div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Full Name:</span> <strong style="color:#ffffff;">${volunteerName}</strong></div>
      ${email ? `<div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Email:</span> <strong style="color:#ffffff;">${email}</strong></div>` : ''}
      ${whatsappNumber ? `<div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">WhatsApp:</span> <strong style="color:#ffffff;">${whatsappNumber}</strong></div>` : ''}
      ${gender ? `<div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Gender:</span> <strong style="color:#ffffff;">${gender}</strong></div>` : ''}
      ${voiceType ? `<div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Voice Type:</span> <strong style="color:#d4af37;">${voiceType}</strong></div>` : ''}
      ${experience ? `<div style="margin-bottom:10px;font-size:14px;"><span style="color:#94a3b8;">Experience:</span> <span style="color:#cbd5e1;">${experience}</span></div>` : ''}
      <div style="font-size:14px;"><span style="color:#94a3b8;">Registered At:</span> <span style="color:#cbd5e1;">${new Date(registeredAt).toLocaleString()}</span></div>
    </div>
  `

  return wrapEmailLayout({
    title: 'New Volunteer Application',
    accentColor: '#7c3aed',
    badgeLabel: 'New Volunteer Application',
    headline: 'New Voice Actor Registered',
    bodyHtml,
    ctaText: 'Review Volunteers',
    ctaUrl: '/voice-studio/admin/volunteers',
    baseUrl,
  })
}
