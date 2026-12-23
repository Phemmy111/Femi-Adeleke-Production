import nodemailer from 'nodemailer'

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string
  subject: string
  html: string
  text?: string
}) {
  // Create transporter with environment variables
  // Only create when function is called, not at module level
  const port = parseInt(process.env.SMTP_PORT || '587', 10)
  const secure =
    port === 465 ? true : port === 587 || port === 25 ? false : process.env.SMTP_SECURE === 'true'

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure,
    auth: {
      user: process.env.EMAIL_ADDRESS,
      pass: process.env.EMAIL_PASSWORD,
    },
  })

  try {
    const info = await transporter.sendMail({
      from: `"Femi Adeleke Production" <${process.env.EMAIL_ADDRESS}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML for plain text
    })

    console.log('Email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Email error:', message)
    return { success: false, error: message }
  }
}
