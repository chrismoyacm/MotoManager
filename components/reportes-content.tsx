'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { format, parseISO, startOfMonth, startOfWeek, getYear } from 'date-fns'
import { es } from 'date-fns/locale'
import { BarChart3, TrendingUp, DollarSign } from 'lucide-react'

interface ReportesContentProps {
  motorcycles: Array<{ id: string; brand: string; model: string }>
  maintenance: Array<{ id: string; date: string; cost: number; type: string; motorcycle_id: string }>
  fuel: Array<{ id: string; date: string; total_cost: number; liters: number; mileage: number | null; motorcycle_id: string }>
}

const CHART_COLORS = [
  'var(--color-chart-1)',
  'var(--color-chart-2)',
  'var(--color-chart-3)',
  'var(--color-chart-4)',
  'var(--color-chart-5)',
]

export function ReportesContent({ motorcycles, maintenance, fuel }: ReportesContentProps) {
  const [selectedMoto, setSelectedMoto] = useState<string>('all')
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'annual'>('monthly')

  const filteredMaintenance = useMemo(() =>
    selectedMoto === 'all' ? maintenance : maintenance.filter((m) => m.motorcycle_id === selectedMoto),
    [selectedMoto, maintenance]
  )

  const filteredFuel = useMemo(() =>
    selectedMoto === 'all' ? fuel : fuel.filter((f) => f.motorcycle_id === selectedMoto),
    [selectedMoto, fuel]
  )

  const totalMaintenanceCost = filteredMaintenance.reduce((sum, m) => sum + Number(m.cost), 0)
  const totalFuelCost = filteredFuel.reduce((sum, f) => sum + Number(f.total_cost), 0)
  const totalLiters = filteredFuel.reduce((sum, f) => sum + Number(f.liters), 0)
  const avgConsumption = filteredFuel.length > 0 ? totalLiters / filteredFuel.length : 0

  // Monthly expense chart data
  const monthlyData = useMemo(() => {
    const map = new Map<string, { month: string; maintenance: number; fuel: number }>()

    filteredMaintenance.forEach((m) => {
      const key = format(startOfMonth(parseISO(m.date)), 'yyyy-MM')
      const label = format(parseISO(m.date), 'MMM yyyy', { locale: es })
      const existing = map.get(key) || { month: label, maintenance: 0, fuel: 0 }
      existing.maintenance += Number(m.cost)
      map.set(key, existing)
    })

    filteredFuel.forEach((f) => {
      const key = format(startOfMonth(parseISO(f.date)), 'yyyy-MM')
      const label = format(parseISO(f.date), 'MMM yyyy', { locale: es })
      const existing = map.get(key) || { month: label, maintenance: 0, fuel: 0 }
      existing.fuel += Number(f.total_cost)
      map.set(key, existing)
    })

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v)
  }, [filteredMaintenance, filteredFuel])

  // Maintenance by type
  const maintenanceByType = useMemo(() => {
    const map = new Map<string, number>()
    filteredMaintenance.forEach((m) => {
      map.set(m.type, (map.get(m.type) || 0) + Number(m.cost))
    })
    return Array.from(map.entries()).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
  }, [filteredMaintenance])

  // Fuel consumption trend
  const fuelTrend = useMemo(() => {
    return filteredFuel.map((f) => ({
      date: format(parseISO(f.date), 'dd MMM', { locale: es }),
      liters: Number(f.liters),
      cost: Number(f.total_cost),
    }))
  }, [filteredFuel])

  const hasData = filteredMaintenance.length > 0 || filteredFuel.length > 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Reportes</h1>
          <p className="text-muted-foreground">Analisis de gastos y consumo de tus motos</p>
        </div>
        <div className="flex gap-3">
          <Select value={selectedMoto} onValueChange={setSelectedMoto}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las motos</SelectItem>
              {motorcycles.map((m) => (
                <SelectItem key={m.id} value={m.id}>{m.brand} {m.model}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Gastos</p>
              <p className="text-xl font-bold text-card-foreground">${(totalMaintenanceCost + totalFuelCost).toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-2/10">
              <TrendingUp className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Promedio por Carga</p>
              <p className="text-xl font-bold text-card-foreground">{avgConsumption.toFixed(1)}L</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10">
              <BarChart3 className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Litros</p>
              <p className="text-xl font-bold text-card-foreground">{totalLiters.toFixed(1)}L</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {!hasData ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <BarChart3 className="h-8 w-8 text-muted-foreground" />
            <div className="text-center">
              <h3 className="text-lg font-semibold text-card-foreground">Sin datos suficientes</h3>
              <p className="text-sm text-muted-foreground">Registra mantenimientos y cargas de gasolina para ver tus reportes.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="expenses" className="flex flex-col gap-4">
          <TabsList className="w-fit">
            <TabsTrigger value="expenses">Gastos Mensuales</TabsTrigger>
            <TabsTrigger value="maintenance">Mantenimientos</TabsTrigger>
            <TabsTrigger value="fuel">Consumo</TabsTrigger>
          </TabsList>

          <TabsContent value="expenses">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Gastos por Mes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" className="text-xs fill-muted-foreground" tick={{ fill: 'var(--color-muted-foreground)' }} />
                      <YAxis className="text-xs fill-muted-foreground" tick={{ fill: 'var(--color-muted-foreground)' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-card)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '8px',
                          color: 'var(--color-card-foreground)',
                        }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                      />
                      <Bar dataKey="maintenance" name="Mantenimiento" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="fuel" name="Gasolina" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Gastos por Tipo de Mantenimiento</CardTitle>
              </CardHeader>
              <CardContent>
                {maintenanceByType.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No hay datos de mantenimiento.</p>
                ) : (
                  <div className="flex flex-col items-center gap-8 lg:flex-row">
                    <div className="h-64 w-full max-w-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={maintenanceByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                            {maintenanceByType.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'var(--color-card)',
                              border: '1px solid var(--color-border)',
                              borderRadius: '8px',
                              color: 'var(--color-card-foreground)',
                            }}
                            formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex flex-col gap-2">
                      {maintenanceByType.map((item, i) => (
                        <div key={item.name} className="flex items-center gap-3">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                          <span className="text-sm text-card-foreground">{item.name}</span>
                          <span className="text-sm font-medium text-muted-foreground">${item.value.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fuel">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Tendencia de Consumo</CardTitle>
              </CardHeader>
              <CardContent>
                {fuelTrend.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No hay datos de gasolina.</p>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={fuelTrend}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="date" className="text-xs fill-muted-foreground" tick={{ fill: 'var(--color-muted-foreground)' }} />
                        <YAxis className="text-xs fill-muted-foreground" tick={{ fill: 'var(--color-muted-foreground)' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--color-card)',
                            border: '1px solid var(--color-border)',
                            borderRadius: '8px',
                            color: 'var(--color-card-foreground)',
                          }}
                        />
                        <Line type="monotone" dataKey="liters" name="Litros" stroke="var(--color-chart-2)" strokeWidth={2} dot={{ fill: 'var(--color-chart-2)' }} />
                        <Line type="monotone" dataKey="cost" name="Costo ($)" stroke="var(--color-chart-1)" strokeWidth={2} dot={{ fill: 'var(--color-chart-1)' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
