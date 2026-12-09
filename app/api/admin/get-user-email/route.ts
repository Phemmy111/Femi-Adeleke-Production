import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json()

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    }

    const clerkAuth = await auth()
    if (!clerkAuth.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Get user details from Clerk
    const clerkClient = await (await import('@clerk/nextjs/server')).clerkClient()
    const user = await clerkClient.users.getUser(userId)

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Failed to get user email:', error)
    return NextResponse.json({ error: 'Failed to get user email' }, { status: 500 })
  }
}
