'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, FileText, Trash2, Shield, CreditCard, FileCheck } from 'lucide-react'
import { format, parseISO, differenceInDays } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'

const DOC_TYPES = [
  { value: 'insurance', label: 'Seguro', icon: Shield },
  { value: 'license', label: 'Licencia', icon: CreditCard },
  { value: 'registration', label: 'Matricula', icon: FileCheck },
  { value: 'other', label: 'Otro', icon: FileText },
]

const REMINDER_OPTIONS = [
  { value: '7', label: '7 dias antes' },
  { value: '15', label: '15 dias antes' },
  { value: '30', label: '30 dias antes' },
]

interface DocumentosContentProps {
  motorcycles: Array<{ id: string; brand: string; model: string }>
  documents: Array<{
    id: string; type: string; title: string; expiry_date: string
    reminder_days: number; notes: string | null; motorcycle_id: string
    motorcycles: { brand: string; model: string }
  }>
  userId: string
}

export function DocumentosContent({ motorcycles, documents: initialDocs, userId }: DocumentosContentProps) {
  const [documents, setDocuments] = useState(initialDocs)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMoto, setSelectedMoto] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [reminderDays, setReminderDays] = useState('15')
  const router = useRouter()

  const getStatusBadge = (expiryDate: string) => {
    const daysLeft = differenceInDays(parseISO(expiryDate), new Date())
    if (daysLeft < 0) return <Badge variant="destructive">Vencido</Badge>
    if (daysLeft <= 7) return <Badge variant="destructive">{daysLeft}d restantes</Badge>
    if (daysLeft <= 15) return <Badge className="bg-chart-3 text-foreground">{daysLeft}d restantes</Badge>
    if (daysLeft <= 30) return <Badge variant="secondary">{daysLeft}d restantes</Badge>
    return <Badge variant="outline">{daysLeft}d restantes</Badge>
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)

    try {
      const { data, error } = await supabase.from('documents').insert({
        user_id: userId,
        motorcycle_id: selectedMoto,
        type: selectedType,
        title: formData.get('title') as string,
        expiry_date: formData.get('expiry_date') as string,
        reminder_days: parseInt(reminderDays),
        notes: (formData.get('notes') as string) || null,
      }).select('*, motorcycles(brand, model)').single()
      if (error) throw error
      setDocuments([...documents, data].sort((a, b) => a.expiry_date.localeCompare(b.expiry_date)))
      setIsOpen(false)
      setSelectedMoto('')
      setSelectedType('')
      setReminderDays('15')
      toast.success('Documento registrado')
      router.refresh()
    } catch {
      toast.error('Error al guardar')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    try {
      await supabase.from('documents').delete().eq('id', id)
      setDocuments(documents.filter((d) => d.id !== id))
      toast.success('Documento eliminado')
      router.refresh()
    } catch {
      toast.error('Error al eliminar')
    }
  }

  const expired = documents.filter((d) => differenceInDays(parseISO(d.expiry_date), new Date()) < 0)
  const expiring = documents.filter((d) => {
    const days = differenceInDays(parseISO(d.expiry_date), new Date())
    return days >= 0 && days <= 30
  })
  const valid = documents.filter((d) => differenceInDays(parseISO(d.expiry_date), new Date()) > 30)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Documentos</h1>
          <p className="text-muted-foreground">
            {documents.length} documentos - {expired.length} vencidos - {expiring.length} por vencer
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button disabled={motorcycles.length === 0}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Documento
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="text-card-foreground">Registrar Documento</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Moto</Label>
                  <Select value={selectedMoto} onValueChange={setSelectedMoto} required>
                    <SelectTrigger><SelectValue placeholder="Seleccionar moto" /></SelectTrigger>
                    <SelectContent>
                      {motorcycles.map((m) => (
                        <SelectItem key={m.id} value={m.id}>{m.brand} {m.model}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Tipo</Label>
                  <Select value={selectedType} onValueChange={setSelectedType} required>
                    <SelectTrigger><SelectValue placeholder="Tipo de documento" /></SelectTrigger>
                    <SelectContent>
                      {DOC_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="title">Titulo</Label>
                  <Input id="title" name="title" placeholder="Ej: Seguro SOAT 2026" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="expiry_date">Fecha de Vencimiento</Label>
                  <Input id="expiry_date" name="expiry_date" type="date" required />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label>Recordatorio</Label>
                  <Select value={reminderDays} onValueChange={setReminderDays}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {REMINDER_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea id="notes" name="notes" placeholder="Notas adicionales..." rows={2} />
              </div>
              <Button type="submit" disabled={isLoading || !selectedMoto || !selectedType} className="w-full">
                {isLoading ? 'Guardando...' : 'Registrar'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {motorcycles.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <FileText className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Primero registra una moto para agregar documentos.</p>
          </CardContent>
        </Card>
      ) : documents.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <FileText className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No hay documentos registrados.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {expired.length > 0 && (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardHeader><CardTitle className="text-destructive">Vencidos</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {expired.map((doc) => (
                    <DocumentRow key={doc.id} doc={doc} onDelete={handleDelete} getStatusBadge={getStatusBadge} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          {expiring.length > 0 && (
            <Card className="border-chart-3/30 bg-chart-3/5">
              <CardHeader><CardTitle className="text-chart-3">Por Vencer (30 dias)</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {expiring.map((doc) => (
                    <DocumentRow key={doc.id} doc={doc} onDelete={handleDelete} getStatusBadge={getStatusBadge} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          {valid.length > 0 && (
            <Card className="border-border bg-card">
              <CardHeader><CardTitle className="text-card-foreground">Vigentes</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {valid.map((doc) => (
                    <DocumentRow key={doc.id} doc={doc} onDelete={handleDelete} getStatusBadge={getStatusBadge} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

function DocumentRow({
  doc,
  onDelete,
  getStatusBadge,
}: {
  doc: {
    id: string; type: string; title: string; expiry_date: string
    reminder_days: number; motorcycles: { brand: string; model: string }
  }
  onDelete: (id: string) => void
  getStatusBadge: (date: string) => React.ReactNode
}) {
  const typeInfo = DOC_TYPES.find((t) => t.value === doc.type) || DOC_TYPES[3]
  const Icon = typeInfo.icon

  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-card-foreground">{doc.title}</p>
          <p className="text-xs text-muted-foreground">
            {doc.motorcycles?.brand} {doc.motorcycles?.model} - Vence: {format(parseISO(doc.expiry_date), 'dd MMM yyyy', { locale: es })}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {getStatusBadge(doc.expiry_date)}
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(doc.id)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}
