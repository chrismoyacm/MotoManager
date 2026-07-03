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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Wrench, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'

const MAINTENANCE_TYPES = [
  'Cambio de Aceite',
  'Frenos',
  'Llantas',
  'Cadena',
  'Filtro de Aire',
  'Bujias',
  'Revision General',
  'Personalizado',
]

interface MantenimientosContentProps {
  motorcycles: Array<{ id: string; brand: string; model: string }>
  records: Array<{
    id: string; type: string; description: string | null; date: string; mileage: number | null
    cost: number; notes: string | null; next_date: string | null; next_mileage: number | null
    motorcycle_id: string; motorcycles: { brand: string; model: string }
  }>
  userId: string
}

export function MantenimientosContent({ motorcycles, records: initialRecords, userId }: MantenimientosContentProps) {
  const [records, setRecords] = useState(initialRecords)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMoto, setSelectedMoto] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)

    try {
      const { data, error } = await supabase.from('maintenance_records').insert({
        user_id: userId,
        motorcycle_id: selectedMoto,
        type: selectedType,
        description: (formData.get('description') as string) || null,
        date: formData.get('date') as string,
        mileage: parseInt(formData.get('mileage') as string) || null,
        cost: parseFloat(formData.get('cost') as string) || 0,
        notes: (formData.get('notes') as string) || null,
        next_date: (formData.get('next_date') as string) || null,
        next_mileage: parseInt(formData.get('next_mileage') as string) || null,
      }).select('*, motorcycles(brand, model)').single()
      if (error) throw error
      setRecords([data, ...records])
      setIsOpen(false)
      setSelectedMoto('')
      setSelectedType('')
      toast.success('Mantenimiento registrado')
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
      await supabase.from('maintenance_records').delete().eq('id', id)
      setRecords(records.filter((r) => r.id !== id))
      toast.success('Registro eliminado')
      router.refresh()
    } catch {
      toast.error('Error al eliminar')
    }
  }

  const totalCost = records.reduce((sum, r) => sum + Number(r.cost), 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Mantenimientos</h1>
          <p className="text-muted-foreground">{records.length} registros - Total: ${totalCost.toFixed(2)}</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button disabled={motorcycles.length === 0}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Mantenimiento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto bg-card">
            <DialogHeader>
              <DialogTitle className="text-card-foreground">Registrar Mantenimiento</DialogTitle>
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
                    <SelectTrigger><SelectValue placeholder="Tipo de mantenimiento" /></SelectTrigger>
                    <SelectContent>
                      {MAINTENANCE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="date">Fecha</Label>
                  <Input id="date" name="date" type="date" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="mileage">Kilometraje</Label>
                  <Input id="mileage" name="mileage" type="number" placeholder="Ej: 15000" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cost">Costo ($)</Label>
                  <Input id="cost" name="cost" type="number" step="0.01" placeholder="0.00" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="next_date">Proxima Fecha</Label>
                  <Input id="next_date" name="next_date" type="date" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="next_mileage">Proximo Km</Label>
                  <Input id="next_mileage" name="next_mileage" type="number" placeholder="Ej: 20000" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Descripcion</Label>
                  <Input id="description" name="description" placeholder="Breve descripcion" />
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
            <Wrench className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Primero registra una moto para agregar mantenimientos.</p>
          </CardContent>
        </Card>
      ) : records.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <Wrench className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No hay mantenimientos registrados.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-card-foreground">Historial de Mantenimientos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Moto</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Km</TableHead>
                    <TableHead>Costo</TableHead>
                    <TableHead>Proxima</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <Badge variant="secondary">{r.type}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{r.motorcycles?.brand} {r.motorcycles?.model}</TableCell>
                      <TableCell className="text-sm">{format(parseISO(r.date), 'dd MMM yyyy', { locale: es })}</TableCell>
                      <TableCell className="text-sm">{r.mileage ? `${r.mileage.toLocaleString()} km` : '-'}</TableCell>
                      <TableCell className="text-sm font-medium">${Number(r.cost).toFixed(2)}</TableCell>
                      <TableCell className="text-sm">{r.next_date ? format(parseISO(r.next_date), 'dd MMM yyyy', { locale: es }) : '-'}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(r.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
