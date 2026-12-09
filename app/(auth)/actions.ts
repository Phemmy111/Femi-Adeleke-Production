'use server'

import { clerkClient } from '@clerk/nextjs/server'

export async function createUserWithEmailAndPassword(email: string, password: string) {
  try {
    const client = await clerkClient()
    const user = await client.users.createUser({
      emailAddress: [email],
      password,
    })

    return { data: { user: { id: user.id } }, error: null }
  } catch (err: any) {
    const message =
      err?.errors?.[0]?.longMessage ||
      err?.errors?.[0]?.message ||
      err?.message ||
      'Failed to create account'

    return { data: null, error: message }
  }
}
