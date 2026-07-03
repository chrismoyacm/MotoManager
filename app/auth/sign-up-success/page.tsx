import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Bike, Mail } from 'lucide-react'

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Bike className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">MotoManager</span>
        </div>
        <Card className="border-border bg-card">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
              <Mail className="h-6 w-6 text-accent" />
            </div>
            <CardTitle className="text-2xl text-card-foreground">Registro exitoso</CardTitle>
            <CardDescription>Revisa tu bandeja de entrada</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              Te hemos enviado un email de confirmacion. Haz clic en el enlace para activar tu cuenta.
            </p>
            <Button variant="outline" asChild className="w-full">
              <Link href="/auth/login">Volver al Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
