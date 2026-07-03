import Link from 'next/link'
import { Bike, BarChart3, Shield, Bell, Fuel, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const features = [
  {
    icon: Bike,
    title: 'Registro de Motos',
    description: 'Registra todas tus motocicletas con marca, modelo, placa, kilometraje y fotos.',
  },
  {
    icon: Wrench,
    title: 'Mantenimientos',
    description: 'Lleva control de cambios de aceite, frenos, llantas y mantenimientos personalizados.',
  },
  {
    icon: Fuel,
    title: 'Gastos de Gasolina',
    description: 'Registra cada carga de combustible y analiza tu consumo promedio.',
  },
  {
    icon: BarChart3,
    title: 'Reportes y Graficos',
    description: 'Reportes semanales, mensuales y anuales con graficos comparativos.',
  },
  {
    icon: Shield,
    title: 'Documentos',
    description: 'Gestiona seguro, licencia y matricula con fechas de vencimiento.',
  },
  {
    icon: Bell,
    title: 'Recordatorios',
    description: 'Alertas configurables 7, 15 o 30 dias antes del vencimiento.',
  },
]

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Bike className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">MotoManager</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Iniciar Sesion</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Registrarse</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 py-24 text-center">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm font-medium text-secondary-foreground">
              <Bike className="h-4 w-4" />
              Plataforma de gestion para motociclistas
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Todo el control de tu moto en un solo lugar
            </h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              Registra mantenimientos, gastos de gasolina, documentos y genera reportes automaticos. La herramienta definitiva para motociclistas organizados.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/auth/sign-up">Comenzar Gratis</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="#features">Ver Funcionalidades</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-border bg-secondary/30 py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                Todo lo que necesitas
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Funcionalidades disenadas para simplificar la gestion de tus motocicletas.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card key={feature.title} className="border-border bg-card transition-shadow hover:shadow-md">
                  <CardContent className="pt-6">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <feature.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-card-foreground">{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">Planes</h2>
              <p className="mt-4 text-lg text-muted-foreground">Empieza gratis y mejora cuando lo necesites.</p>
            </div>
            <div className="mx-auto grid max-w-3xl gap-8 sm:grid-cols-2">
              <Card className="border-border bg-card">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-card-foreground">Gratis</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-foreground">$0</span>
                    <span className="text-muted-foreground">/mes</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> 1 motocicleta</li>
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> Mantenimientos ilimitados</li>
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> Registro de gasolina</li>
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> Reportes basicos</li>
                  </ul>
                  <Button variant="outline" className="mt-8 w-full" asChild>
                    <Link href="/auth/sign-up">Comenzar</Link>
                  </Button>
                </CardContent>
              </Card>
              <Card className="border-primary bg-card ring-2 ring-primary">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-card-foreground">Premium</h3>
                    <span className="rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-primary-foreground">Popular</span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-foreground">$9.99</span>
                    <span className="text-muted-foreground">/mes</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> Motos ilimitadas</li>
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> Reportes avanzados</li>
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> Recordatorios por email</li>
                    <li className="flex items-center gap-2"><span className="text-accent">&#10003;</span> Soporte prioritario</li>
                  </ul>
                  <Button className="mt-8 w-full" asChild>
                    <Link href="/auth/sign-up">Elegir Premium</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-secondary/30 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-sm text-muted-foreground">
          <p>MotoManager 2026. Todos los derechos reservados.</p>
          <div className="flex items-center gap-2">
            <Bike className="h-4 w-4" />
            <span className="font-medium">MotoManager</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
