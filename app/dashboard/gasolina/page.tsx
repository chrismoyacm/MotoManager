import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { GasolinaContent } from '@/components/gasolina-content'

export default async function GasolinaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: motorcycles }, { data: records }] = await Promise.all([
    supabase.from('motorcycles').select('id, brand, model').eq('user_id', user.id),
    supabase.from('fuel_records').select('*, motorcycles(brand, model)').eq('user_id', user.id).order('date', { ascending: false }),
  ])

  return <GasolinaContent motorcycles={motorcycles || []} records={records || []} userId={user.id} />
}
