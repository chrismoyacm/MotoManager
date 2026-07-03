'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bike, Wrench, Fuel, FileText, AlertTriangle, DollarSign, TrendingUp, Calendar } from 'lucide-react'
import { format, differenceInDays, isSameMonth, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

interface DashboardContentProps {
  profile: { full_name: string; plan: string } | null
  motorcycles: Array<{ id: string; brand: string; model: string; year: number; mileage: number }>
  maintenance: Array<{ id: string; type: string; date: string; cost: number; next_date: string | null; motorcycles: { brand: string; model: string } }>
  fuel: Array<{ id: string; date: string; liters: number; total_cost: number; mileage: number | null; motorcycles: { brand: string; model: string } }>
  documents: Array<{ id: string; type: string; title: string; expiry_date: string; motorcycles: { brand: string; model: string } }>
}

export function DashboardContent({ profile, motorcycles, maintenance, fuel, documents }: DashboardContentProps) {
  const totalMotos = motorcycles.length
  const currentDate = new Date()
  const totalMaintenanceCost = maintenance
    .filter((m) => isSameMonth(parseISO(m.date), currentDate))
    .reduce((sum, m) => sum + Number(m.cost), 0)
  const totalFuelCost = fuel
    .filter((f) => isSameMonth(parseISO(f.date), currentDate))
    .reduce((sum, f) => sum + Number(f.total_cost), 0)
  const totalMonthCost = totalMaintenanceCost + totalFuelCost
  const recentMaintenance = maintenance.slice(0, 5)
  const recentFuel = fuel.slice(0, 5)

  const expiringDocs = documents.filter((doc) => {
    const daysUntil = differenceInDays(parseISO(doc.expiry_date), new Date())
    return daysUntil <= 30 && daysUntil >= 0
  })

  const upcomingMaintenance = maintenance.filter((m) => m.next_date && differenceInDays(parseISO(m.next_date), new Date()) >= 0)

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Hola, {profile?.full_name || 'Motociclista'}
        </h1>
        <p className="text-muted-foreground">
          Resumen de tu cuenta
          <Badge variant="secondary" className="ml-2 text-xs">
            Plan {profile?.plan === 'premium' ? 'Premium' : 'Gratuito'}
          </Badge>
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Bike className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Motos</p>
              <p className="text-2xl font-bold text-card-foreground">{totalMotos}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
              <DollarSign className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Gasto del Mes</p>
              <p className="text-2xl font-bold text-card-foreground">${totalMonthCost.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-3/10">
              <TrendingUp className="h-6 w-6 text-chart-3" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Gasolina</p>
              <p className="text-2xl font-bold text-card-foreground">${totalFuelCost.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Alertas</p>
              <p className="text-2xl font-bold text-card-foreground">{expiringDocs.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts section */}
      {expiringDocs.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Documentos por Vencer
            </CardTitle>
            <CardDescription>Documentos que vencen en los proximos 30 dias</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {expiringDocs.map((doc) => {
                const daysLeft = differenceInDays(parseISO(doc.expiry_date), new Date())
                return (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-card-foreground">{doc.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.motorcycles?.brand} {doc.motorcycles?.model}
                        </p>
                      </div>
                    </div>
                    <Badge variant={daysLeft <= 7 ? 'destructive' : 'secondary'}>
                      {daysLeft === 0 ? 'Hoy' : `${daysLeft} dias`}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent maintenance */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-card-foreground">
              <Wrench className="h-5 w-5 text-primary" />
              Ultimos Mantenimientos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {maintenance.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay mantenimientos registrados.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {recentMaintenance.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div>
                      <p className="text-sm font-medium text-card-foreground">{m.type}</p>
                      <p className="text-xs text-muted-foreground">
                        {m.motorcycles?.brand} {m.motorcycles?.model} - {format(parseISO(m.date), 'dd MMM yyyy', { locale: es })}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-card-foreground">${Number(m.cost).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming maintenance */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-card-foreground">
              <Calendar className="h-5 w-5 text-accent" />
              Proximos Mantenimientos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingMaintenance.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay mantenimientos programados.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {upcomingMaintenance.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div>
                      <p className="text-sm font-medium text-card-foreground">{m.type}</p>
                      <p className="text-xs text-muted-foreground">
                        {m.motorcycles?.brand} {m.motorcycles?.model}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {format(parseISO(m.next_date!), 'dd MMM yyyy', { locale: es })}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent fuel */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-card-foreground">
              <Fuel className="h-5 w-5 text-chart-3" />
              Ultimas Cargas de Gasolina
            </CardTitle>
          </CardHeader>
          <CardContent>
            {fuel.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay registros de gasolina.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {recentFuel.map((f) => (
                  <div key={f.id} className="flex flex-col gap-1 rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-card-foreground">
                        {f.motorcycles?.brand} {f.motorcycles?.model}
                      </p>
                      <span className="text-sm font-semibold text-card-foreground">${Number(f.total_cost).toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {Number(f.liters).toFixed(1)}L - {format(parseISO(f.date), 'dd MMM yyyy', { locale: es })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
