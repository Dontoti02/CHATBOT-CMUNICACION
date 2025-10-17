import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';

export function Header() {
  return (
    <header className="bg-background/80 backdrop-blur-sm sticky top-0 z-40 border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-4">
          <Button asChild variant="ghost" className="text-sm sm:text-base">
            <Link href="/login">Ingresar</Link>
          </Button>
          <Button asChild className="text-sm sm:text-base">
            <Link href="/register">Registrarse</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
