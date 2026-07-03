import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DocumentosContent } from '@/components/documentos-content'

export default async function DocumentosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: motorcycles }, { data: documents }] = await Promise.all([
    supabase.from('motorcycles').select('id, brand, model').eq('user_id', user.id),
    supabase.from('documents').select('*, motorcycles(brand, model)').eq('user_id', user.id).order('expiry_date', { ascending: true }),
  ])

  return <DocumentosContent motorcycles={motorcycles || []} documents={documents || []} userId={user.id} />
}
