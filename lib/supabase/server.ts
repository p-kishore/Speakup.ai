import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { supabasePublic } from './client'

export async function createServerSupabase() {
  const pub = supabasePublic()
  if (!pub) return null
  const cookieStore = await cookies()
  return createServerClient(pub.url, pub.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          /* Called from a Server Component. Middleware refreshes the session. */
        }
      },
    },
  })
}
