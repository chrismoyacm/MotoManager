'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Fuel, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'

interface GasolinaContentProps {
  motorcycles: Array<{ id: string; brand: string; model: string }>
  records: Array<{
    id: string; date: string; liters: number; price_per_unit: number
    total_cost: number; mileage: number | null; motorcycle_id: string
    motorcycles: { brand: string; model: string }
  }>
  userId: string
}

export function GasolinaContent({ motorcycles, records: initialRecords, userId }: GasolinaContentProps) {
  const [records, setRecords] = useState(initialRecords)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMoto, setSelectedMoto] = useState('')
  const [liters, setLiters] = useState('')
  const [pricePerUnit, setPricePerUnit] = useState('')
  const router = useRouter()

  const totalCost = records.reduce((sum, r) => sum + Number(r.total_cost), 0)
  const totalLiters = records.reduce((sum, r) => sum + Number(r.liters), 0)
  const calculatedTotal = (parseFloat(liters) || 0) * (parseFloat(pricePerUnit) || 0)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)

    try {
      const { data, error } = await supabase.from('fuel_records').insert({
        user_id: userId,
        motorcycle_id: selectedMoto,
        date: formData.get('date') as string,
        liters: parseFloat(liters),
        price_per_unit: parseFloat(pricePerUnit),
        total_cost: calculatedTotal,
        mileage: parseInt(formData.get('mileage') as string) || null,
      }).select('*, motorcycles(brand, model)').single()
      if (error) throw error
      setRecords([data, ...records])
      setIsOpen(false)
      setSelectedMoto('')
      setLiters('')
      setPricePerUnit('')
      toast.success('Carga registrada')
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
      await supabase.from('fuel_records').delete().eq('id', id)
      setRecords(records.filter((r) => r.id !== id))
      toast.success('Registro eliminado')
      router.refresh()
    } catch {
      toast.error('Error al eliminar')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Gasolina</h1>
          <p className="text-muted-foreground">
            {records.length} cargas - {totalLiters.toFixed(1)}L - Total: ${totalCost.toFixed(2)}
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button disabled={motorcycles.length === 0}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Carga
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="text-card-foreground">Registrar Carga de Gasolina</DialogTitle>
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
                  <Label htmlFor="date">Fecha</Label>
                  <Input id="date" name="date" type="date" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="liters">Litros</Label>
                  <Input id="liters" type="number" step="0.01" placeholder="0.00" required value={liters} onChange={(e) => setLiters(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price_per_unit">Precio por Litro ($)</Label>
                  <Input id="price_per_unit" type="number" step="0.01" placeholder="0.00" required value={pricePerUnit} onChange={(e) => setPricePerUnit(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label>Total ($)</Label>
                  <Input value={calculatedTotal.toFixed(2)} readOnly className="bg-secondary" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="mileage">Kilometraje</Label>
                  <Input id="mileage" name="mileage" type="number" placeholder="Ej: 15000" />
                </div>
              </div>
              <Button type="submit" disabled={isLoading || !selectedMoto} className="w-full">
                {isLoading ? 'Guardando...' : 'Registrar'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {motorcycles.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <Fuel className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Primero registra una moto para agregar cargas de gasolina.</p>
          </CardContent>
        </Card>
      ) : records.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <Fuel className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No hay registros de gasolina.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-card-foreground">Historial de Cargas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Moto</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Litros</TableHead>
                    <TableHead>$/Litro</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Km</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="text-sm">{r.motorcycles?.brand} {r.motorcycles?.model}</TableCell>
                      <TableCell className="text-sm">{format(parseISO(r.date), 'dd MMM yyyy', { locale: es })}</TableCell>
                      <TableCell className="text-sm">{Number(r.liters).toFixed(1)}L</TableCell>
                      <TableCell className="text-sm">${Number(r.price_per_unit).toFixed(2)}</TableCell>
                      <TableCell className="text-sm font-medium">${Number(r.total_cost).toFixed(2)}</TableCell>
                      <TableCell className="text-sm">{r.mileage ? `${r.mileage.toLocaleString()} km` : '-'}</TableCell>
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
