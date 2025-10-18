import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'WEB-CHATBOT | Plataforma Educativa con IA',
  description: 'Plataforma educativa interactiva con chatbot Nathan para potenciar las habilidades de comunicación en primaria.',
  keywords: 'educación, chatbot, IA, comunicación, primaria, Nathan, aprendizaje',
  authors: [{ name: 'WEB-CHATBOT Team' }],
  creator: 'WEB-CHATBOT',
  publisher: 'WEB-CHATBOT',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'WEB-CHATBOT | Plataforma Educativa con IA',
    description: 'Plataforma educativa interactiva con chatbot Nathan para potenciar las habilidades de comunicación en primaria.',
    type: 'website',
    locale: 'es_ES',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WEB-CHATBOT | Plataforma Educativa con IA',
    description: 'Plataforma educativa interactiva con chatbot Nathan para potenciar las habilidades de comunicación en primaria.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#667eea" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
        <link href="https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
