import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardContent } from '@/components/dashboard-content'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [
    { data: profile },
    { data: motorcycles },
    { data: maintenance },
    { data: fuel },
    { data: documents },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('motorcycles').select('*').eq('user_id', user.id),
    supabase.from('maintenance_records').select('*, motorcycles(brand, model)').eq('user_id', user.id).order('date', { ascending: false }),
    supabase.from('fuel_records').select('*, motorcycles(brand, model)').eq('user_id', user.id).order('date', { ascending: false }),
    supabase.from('documents').select('*, motorcycles(brand, model)').eq('user_id', user.id).order('expiry_date', { ascending: true }),
  ])

  return (
    <DashboardContent
      profile={profile}
      motorcycles={motorcycles || []}
      maintenance={maintenance || []}
      fuel={fuel || []}
      documents={documents || []}
    />
  )
}
