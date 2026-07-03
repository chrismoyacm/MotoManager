import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PerfilContent } from '@/components/perfil-content'

export default async function PerfilPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  return <PerfilContent profile={profile} email={user.email || ''} />
}
