import 'server-only'
import { createHmac, randomBytes } from 'node:crypto'

const devSecret = randomBytes(32).toString('hex')

/** Nøglen bag galleri-, kollektions- og admincookies. Der må aldrig stå en fast værdi i koden. */
export function sessionSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET
  // Er der ikke sat en særskilt nøgle, afledes den af servernøglen til Supabase, som kun serveren kender
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (service) return createHmac('sha256', service).update('casa-vega-portfolio:session').digest('hex')
  if (process.env.NODE_ENV === 'production') throw new Error('ADMIN_SESSION_SECRET mangler')
  return devSecret
}
