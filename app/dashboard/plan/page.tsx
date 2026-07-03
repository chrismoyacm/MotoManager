import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PlanContent } from '@/components/plan-content'

export default async function PlanPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: motorcycles } = await supabase.from('motorcycles').select('id').eq('user_id', user.id)

  return <PlanContent profile={profile} motoCount={motorcycles?.length || 0} />
}
