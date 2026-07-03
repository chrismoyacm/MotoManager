import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MantenimientosContent } from '@/components/mantenimientos-content'

export default async function MantenimientosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: motorcycles }, { data: records }] = await Promise.all([
    supabase.from('motorcycles').select('id, brand, model').eq('user_id', user.id),
    supabase.from('maintenance_records').select('*, motorcycles(brand, model)').eq('user_id', user.id).order('date', { ascending: false }),
  ])

  return <MantenimientosContent motorcycles={motorcycles || []} records={records || []} userId={user.id} />
}
