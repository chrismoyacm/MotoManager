'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, Bike, Calendar, Gauge, Hash, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface Motorcycle {
  id: string
  brand: string
  model: string
  year: number
  plate: string | null
  mileage: number
  photo_url: string | null
  purchase_date: string | null
}

interface MotosContentProps {
  motorcycles: Motorcycle[]
  plan: string
  userId: string
}

export function MotosContent({ motorcycles: initialMotorcycles, plan, userId }: MotosContentProps) {
  const [motorcycles, setMotorcycles] = useState(initialMotorcycles)
  const [isOpen, setIsOpen] = useState(false)
  const [editingMoto, setEditingMoto] = useState<Motorcycle | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const canAddMoto = plan === 'premium' || motorcycles.length < 1

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)

    const motoData = {
      user_id: userId,
      brand: formData.get('brand') as string,
      model: formData.get('model') as string,
      year: parseInt(formData.get('year') as string),
      plate: (formData.get('plate') as string) || null,
      mileage: parseInt(formData.get('mileage') as string) || 0,
      purchase_date: (formData.get('purchase_date') as string) || null,
    }

    try {
      if (editingMoto) {
        const { data, error } = await supabase
          .from('motorcycles')
          .update({ ...motoData, updated_at: new Date().toISOString() })
          .eq('id', editingMoto.id)
          .select()
          .single()
        if (error) throw error
        setMotorcycles(motorcycles.map((m) => (m.id === editingMoto.id ? data : m)))
        toast.success('Moto actualizada')
      } else {
        const { data, error } = await supabase.from('motorcycles').insert(motoData).select().single()
        if (error) throw error
        setMotorcycles([data, ...motorcycles])
        toast.success('Moto registrada')
      }
      setIsOpen(false)
      setEditingMoto(null)
      router.refresh()
    } catch {
      toast.error('Error al guardar la moto')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    try {
      const { error } = await supabase.from('motorcycles').delete().eq('id', id)
      if (error) throw error
      setMotorcycles(motorcycles.filter((m) => m.id !== id))
      toast.success('Moto eliminada')
      router.refresh()
    } catch {
      toast.error('Error al eliminar la moto')
    }
  }

  const openEdit = (moto: Motorcycle) => {
    setEditingMoto(moto)
    setIsOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Mis Motos</h1>
          <p className="text-muted-foreground">
            {motorcycles.length} moto{motorcycles.length !== 1 ? 's' : ''} registrada{motorcycles.length !== 1 ? 's' : ''}
            {plan === 'free' && <Badge variant="secondary" className="ml-2 text-xs">Limite: 1 moto (Plan Gratuito)</Badge>}
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) setEditingMoto(null) }}>
          <DialogTrigger asChild>
            <Button disabled={!canAddMoto}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Moto
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="text-card-foreground">
                {editingMoto ? 'Editar Moto' : 'Nueva Moto'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="brand">Marca</Label>
                  <Input id="brand" name="brand" placeholder="Honda" required defaultValue={editingMoto?.brand} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="model">Modelo</Label>
                  <Input id="model" name="model" placeholder="CBR 600" required defaultValue={editingMoto?.model} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="year">Ano</Label>
                  <Input id="year" name="year" type="number" placeholder="2024" required defaultValue={editingMoto?.year} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="plate">Placa</Label>
                  <Input id="plate" name="plate" placeholder="ABC-123" defaultValue={editingMoto?.plate || ''} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="mileage">Kilometraje</Label>
                  <Input id="mileage" name="mileage" type="number" placeholder="0" defaultValue={editingMoto?.mileage} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="purchase_date">Fecha de Compra</Label>
                  <Input id="purchase_date" name="purchase_date" type="date" defaultValue={editingMoto?.purchase_date || ''} />
                </div>
              </div>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? 'Guardando...' : editingMoto ? 'Actualizar' : 'Registrar'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {motorcycles.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Bike className="h-8 w-8 text-primary" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-semibold text-card-foreground">No tienes motos registradas</h3>
              <p className="text-sm text-muted-foreground">Agrega tu primera motocicleta para comenzar.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {motorcycles.map((moto) => (
            <Card key={moto.id} className="border-border bg-card transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Bike className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base text-card-foreground">{moto.brand} {moto.model}</CardTitle>
                    <p className="text-xs text-muted-foreground">{moto.year}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(moto)}>
                    <Pencil className="h-3.5 w-3.5" />
                    <span className="sr-only">Editar</span>
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(moto.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="sr-only">Eliminar</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {moto.plate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Hash className="h-3.5 w-3.5" />
                      <span>{moto.plate}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Gauge className="h-3.5 w-3.5" />
                    <span>{moto.mileage.toLocaleString()} km</span>
                  </div>
                  {moto.purchase_date && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{moto.purchase_date}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
