/**
 * @fileOverview This is the root layout for the entire application.
 * It wraps all pages with essential providers and sets up the global
 * HTML structure, including fonts and metadata.
 */

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/user-stats-context';

// Metadata for the application, used for SEO and browser tab information.
export const metadata: Metadata = {
  title: 'LangoAI',
  description: 'AI-powered English learning platform for professionals.',
};

/**
 * The root layout component.
 * @param {object} props - The properties for the component.
 * @param {React.ReactNode} props.children - The child components to be rendered within this layout.
 * @returns {React.ReactElement} The root layout structure.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Preconnect to Google Fonts for performance optimization. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Import the 'Inter' and 'Space Grotesk' fonts. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        {/* AuthProvider wraps the entire app to provide user authentication and stats context. */}
        <AuthProvider>
          {children}
          {/* Toaster component is placed here to be available on all pages for notifications. */}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
