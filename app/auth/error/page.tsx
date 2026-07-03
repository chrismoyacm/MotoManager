import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>
}) {
  const params = await searchParams

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-2xl text-card-foreground">Error de Autenticacion</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-sm text-muted-foreground">
              {params?.error ? `Error: ${params.error}` : 'Ocurrio un error inesperado.'}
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
