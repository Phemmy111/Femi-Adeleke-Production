export function generateSubmissionApprovedEmail({
  volunteerName,
  characterName,
  productionTitle,
  episodeTitle,
  yorubaDialogue,
  englishInterpretation,
  adminComments,
}: {
  volunteerName: string
  characterName: string
  productionTitle: string
  episodeTitle: string
  yorubaDialogue: string
  englishInterpretation: string
  adminComments?: string
}) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recording Approved - Femi Adeleke Production</title>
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
      <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 20px; border-radius: 12px; margin-bottom: 30px; text-align: center;">
        <div style="font-size: 48px; margin-bottom: 10px;">🎉</div>
        <h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #ffffff;">
          Great News! Your Recording Has Been Approved
        </h1>
      </div>

      <!-- Greeting -->
      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 20px;">
        Dear <strong style="color: #d4af37;">${volunteerName}</strong>,
      </p>

      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 30px;">
        We're thrilled to inform you that your voice recording for <strong style="color: #d4af37;">${characterName}</strong> has been approved! Your performance captured the essence of the character beautifully.
      </p>

      <!-- Recording Details -->
      <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 30px;">
        <h2 style="margin: 0 0 20px 0; font-size: 18px; color: #d4af37; border-bottom: 1px solid rgba(212, 175, 55, 0.3); padding-bottom: 10px;">
          Recording Details
        </h2>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Production</div>
          <div style="font-size: 16px; color: #ffffff;">${productionTitle}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Episode</div>
          <div style="font-size: 16px; color: #ffffff;">${episodeTitle}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Character</div>
          <div style="font-size: 16px; color: #d4af37; font-weight: bold;">${characterName}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Yoruba Dialogue</div>
          <div style="font-size: 16px; color: #ffffff; font-style: italic;">"${yorubaDialogue}"</div>
        </div>
        
        <div>
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">English Interpretation</div>
          <div style="font-size: 16px; color: #cbd5e1;">"${englishInterpretation}"</div>
        </div>
      </div>

      ${adminComments ? `
      <!-- Admin Comments -->
      <div style="background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10b981; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
        <div style="font-size: 12px; color: #10b981; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Admin Feedback</div>
        <div style="font-size: 15px; color: #e2e8f0; line-height: 1.6;">${adminComments}</div>
      </div>
      ` : ''}

      <!-- Call to Action -->
      <div style="text-align: center; margin-bottom: 30px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://your-app-url.com'}/voice-studio/volunteer" 
           style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8962e 100%); color: #0a0f1a; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);">
          View Your Recordings
        </a>
      </div>

      <!-- Encouragement -->
      <div style="background: rgba(212, 175, 55, 0.1); border-radius: 12px; padding: 25px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 10px;">🎬</div>
        <p style="margin: 0; font-size: 15px; color: #d4af37; font-style: italic;">
          "Your talent brings our stories to life. Thank you for your dedication!"
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background: #0a0f1a; padding: 30px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.1);">
      <div style="font-size: 14px; color: #94a3b8; margin-bottom: 10px;">
        © ${new Date().getFullYear()} Femi Adeleke Production. All rights reserved.
      </div>
      <div style="font-size: 12px; color: #64748b;">
        This email was sent to ${process.env.EMAIL_ADDRESS}. Please do not reply to this email.
      </div>
    </div>
  </div>
</body>
</html>
  `
}

export function generateSubmissionRejectedEmail({
  volunteerName,
  characterName,
  productionTitle,
  episodeTitle,
  yorubaDialogue,
  adminComments,
  voiceFeedbackUrl,
}: {
  volunteerName: string
  characterName: string
  productionTitle: string
  episodeTitle: string
  yorubaDialogue: string
  adminComments: string
  voiceFeedbackUrl?: string
}) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recording Review - Femi Adeleke Production</title>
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
      
      <!-- Review Banner -->
      <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 20px; border-radius: 12px; margin-bottom: 30px; text-align: center;">
        <div style="font-size: 48px; margin-bottom: 10px;">📝</div>
        <h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #ffffff;">
          Your Recording Needs Some Adjustments
        </h1>
      </div>

      <!-- Greeting -->
      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 20px;">
        Dear <strong style="color: #d4af37;">${volunteerName}</strong>,
      </p>

      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 30px;">
        Thank you for your submission for <strong style="color: #d4af37;">${characterName}</strong>. Our team has reviewed your recording and has some feedback to help you improve.
      </p>

      <!-- Recording Details -->
      <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 30px;">
        <h2 style="margin: 0 0 20px 0; font-size: 18px; color: #d4af37; border-bottom: 1px solid rgba(212, 175, 55, 0.3); padding-bottom: 10px;">
          Recording Details
        </h2>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Production</div>
          <div style="font-size: 16px; color: #ffffff;">${productionTitle}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Episode</div>
          <div style="font-size: 16px; color: #ffffff;">${episodeTitle}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Character</div>
          <div style="font-size: 16px; color: #d4af37; font-weight: bold;">${characterName}</div>
        </div>
        
        <div>
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Yoruba Dialogue</div>
          <div style="font-size: 16px; color: #ffffff; font-style: italic;">"${yorubaDialogue}"</div>
        </div>
      </div>

      <!-- Admin Comments -->
      <div style="background: rgba(245, 158, 11, 0.1); border-left: 4px solid #f59e0b; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
        <div style="font-size: 12px; color: #f59e0b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Admin Feedback</div>
        <div style="font-size: 15px; color: #e2e8f0; line-height: 1.6;">${adminComments}</div>
      </div>

      ${voiceFeedbackUrl ? `
      <!-- Voice Feedback -->
      <div style="background: rgba(139, 92, 246, 0.1); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 30px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 10px;">🎙️</div>
        <h3 style="margin: 0 0 15px 0; font-size: 16px; color: #a78bfa;">Voice Feedback Available</h3>
        <p style="margin: 0 0 20px 0; font-size: 14px; color: #cbd5e1;">
          Our admin has recorded a voice note with specific guidance for your performance.
        </p>
        <audio controls style="width: 100%; max-width: 400px;">
          <source src="${voiceFeedbackUrl}" type="audio/webm">
          Your browser does not support audio playback.
        </audio>
      </div>
      ` : ''}

      <!-- Call to Action -->
      <div style="text-align: center; margin-bottom: 30px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://your-app-url.com'}/voice-studio/volunteer" 
           style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #0a0f1a; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3);">
          Record New Version
        </a>
      </div>

      <!-- Encouragement -->
      <div style="background: rgba(212, 175, 55, 0.1); border-radius: 12px; padding: 25px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 10px;">💪</div>
        <p style="margin: 0; font-size: 15px; color: #d4af37; font-style: italic;">
          "Every great performance starts with learning. We believe in your talent!"
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background: #0a0f1a; padding: 30px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.1);">
      <div style="font-size: 14px; color: #94a3b8; margin-bottom: 10px;">
        © ${new Date().getFullYear()} Femi Adeleke Production. All rights reserved.
      </div>
      <div style="font-size: 12px; color: #64748b;">
        This email was sent to ${process.env.EMAIL_ADDRESS}. Please do not reply to this email.
      </div>
    </div>
  </div>
</body>
</html>
  `
}

export function generateNewSubmissionEmail({
  adminName,
  volunteerName,
  characterName,
  productionTitle,
  episodeTitle,
  yorubaDialogue,
  submittedAt,
}: {
  adminName: string
  volunteerName: string
  characterName: string
  productionTitle: string
  episodeTitle: string
  yorubaDialogue: string
  submittedAt: string
}) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Submission - Femi Adeleke Production</title>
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
      
      <!-- New Submission Banner -->
      <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 20px; border-radius: 12px; margin-bottom: 30px; text-align: center;">
        <div style="font-size: 48px; margin-bottom: 10px;">🎤</div>
        <h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #ffffff;">
          New Voice Submission Awaiting Review
        </h1>
      </div>

      <!-- Greeting -->
      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 20px;">
        Dear <strong style="color: #d4af37;">${adminName}</strong>,
      </p>

      <p style="font-size: 16px; line-height: 1.6; color: #e2e8f0; margin-bottom: 30px;">
        <strong style="color: #d4af37;">${volunteerName}</strong> has submitted a new voice recording for <strong style="color: #d4af37;">${characterName}</strong>. Please review it at your earliest convenience.
      </p>

      <!-- Submission Details -->
      <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 30px;">
        <h2 style="margin: 0 0 20px 0; font-size: 18px; color: #d4af37; border-bottom: 1px solid rgba(212, 175, 55, 0.3); padding-bottom: 10px;">
          Submission Details
        </h2>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Volunteer</div>
          <div style="font-size: 16px; color: #ffffff;">${volunteerName}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Production</div>
          <div style="font-size: 16px; color: #ffffff;">${productionTitle}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Episode</div>
          <div style="font-size: 16px; color: #ffffff;">${episodeTitle}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Character</div>
          <div style="font-size: 16px; color: #d4af37; font-weight: bold;">${characterName}</div>
        </div>
        
        <div style="margin-bottom: 15px;">
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Yoruba Dialogue</div>
          <div style="font-size: 16px; color: #ffffff; font-style: italic;">"${yorubaDialogue}"</div>
        </div>
        
        <div>
          <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Submitted At</div>
          <div style="font-size: 16px; color: #cbd5e1;">${new Date(submittedAt).toLocaleString()}</div>
        </div>
      </div>

      <!-- Call to Action -->
      <div style="text-align: center; margin-bottom: 30px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://your-app-url.com'}/voice-studio/admin/submissions" 
           style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);">
          Review Submission
        </a>
      </div>

      <!-- Info -->
      <div style="background: rgba(212, 175, 55, 0.1); border-radius: 12px; padding: 25px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 10px;">⚡</div>
        <p style="margin: 0; font-size: 15px; color: #d4af37; font-style: italic;">
          "Quick reviews help keep the production moving. Thank you for your dedication!"
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background: #0a0f1a; padding: 30px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.1);">
      <div style="font-size: 14px; color: #94a3b8; margin-bottom: 10px;">
        © ${new Date().getFullYear()} Femi Adeleke Production. All rights reserved.
      </div>
      <div style="font-size: 12px; color: #64748b;">
        This email was sent to ${process.env.EMAIL_ADDRESS}. Please do not reply to this email.
      </div>
    </div>
  </div>
</body>
</html>
  `
}
