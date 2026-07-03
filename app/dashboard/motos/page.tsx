import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MotosContent } from '@/components/motos-content'

export default async function MotosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
  const { data: motorcycles } = await supabase.from('motorcycles').select('*').eq('user_id', user.id).order('created_at', { ascending: false })

  return <MotosContent motorcycles={motorcycles || []} plan={profile?.plan || 'free'} userId={user.id} />
}
