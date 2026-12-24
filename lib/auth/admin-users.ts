/**
 * De Supabase-konti, der må bruge /admin. At være logget ind er ikke nok, for enhver kan oprette en konto i Supabase,
 * når tilmelding er åben. Flere administratorer: skriv id'erne i ADMIN_USER_IDS, adskilt af komma.
 */
const OWNER_ID = 'd20bb30e-ae1c-45cc-bd41-f007eea48d80'

export function isAdminUser(user: { id: string } | null | undefined): boolean {
  if (!user) return false
  const extra = (process.env.ADMIN_USER_IDS ?? '').split(',').map((id) => id.trim()).filter(Boolean)
  return user.id === OWNER_ID || extra.includes(user.id)
}
