import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ReportesContent } from '@/components/reportes-content'

export default async function ReportesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: motorcycles }, { data: maintenance }, { data: fuel }] = await Promise.all([
    supabase.from('motorcycles').select('id, brand, model').eq('user_id', user.id),
    supabase.from('maintenance_records').select('*').eq('user_id', user.id).order('date', { ascending: true }),
    supabase.from('fuel_records').select('*').eq('user_id', user.id).order('date', { ascending: true }),
  ])

  return <ReportesContent motorcycles={motorcycles || []} maintenance={maintenance || []} fuel={fuel || []} />
}
