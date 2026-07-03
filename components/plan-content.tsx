'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, Bike, BarChart3, Bell, Headphones } from 'lucide-react'

interface PlanContentProps {
  profile: { plan: string; full_name: string } | null
  motoCount: number
}

export function PlanContent({ profile, motoCount }: PlanContentProps) {
  const isPremium = profile?.plan === 'premium'

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Mi Plan</h1>
        <p className="text-muted-foreground">
          Plan actual: <Badge variant={isPremium ? 'default' : 'secondary'}>{isPremium ? 'Premium' : 'Gratuito'}</Badge>
          {' '}  -  {motoCount} moto{motoCount !== 1 ? 's' : ''} registrada{motoCount !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Free Plan */}
        <Card className={`border-border bg-card ${!isPremium ? 'ring-2 ring-primary' : ''}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-card-foreground">Gratuito</CardTitle>
              {!isPremium && <Badge>Actual</Badge>}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-foreground">$0</span>
              <span className="text-muted-foreground">/mes</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /> 1 motocicleta</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /> Mantenimientos ilimitados</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /> Registro de gasolina</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /> Reportes basicos</li>
            </ul>
          </CardContent>
        </Card>

        {/* Premium Monthly */}
        <Card className={`border-border bg-card ${isPremium ? 'ring-2 ring-primary' : ''}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-card-foreground">Premium Mensual</CardTitle>
              {isPremium && <Badge>Actual</Badge>}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-foreground">$9.99</span>
              <span className="text-muted-foreground">/mes</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Bike className="h-4 w-4 text-primary" /> Motos ilimitadas</li>
              <li className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /> Reportes avanzados</li>
              <li className="flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Recordatorios por email</li>
              <li className="flex items-center gap-2"><Headphones className="h-4 w-4 text-primary" /> Soporte prioritario</li>
            </ul>
            {!isPremium && <p className="mt-6 text-sm text-muted-foreground">Este plan esta deshabilitado por ahora.</p>}
          </CardContent>
        </Card>

        {/* Premium Annual */}
        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-card-foreground">Premium Anual</CardTitle>
              <Badge variant="secondary">Ahorra 17%</Badge>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-foreground">$99.90</span>
              <span className="text-muted-foreground">/ano</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Bike className="h-4 w-4 text-primary" /> Motos ilimitadas</li>
              <li className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /> Reportes avanzados</li>
              <li className="flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Recordatorios por email</li>
              <li className="flex items-center gap-2"><Headphones className="h-4 w-4 text-primary" /> Soporte prioritario</li>
            </ul>
            {!isPremium && <p className="mt-6 text-sm text-muted-foreground">La suscripcion anual tampoco esta disponible.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
