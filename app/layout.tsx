'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import React from 'react';
import { usePathname } from 'next/navigation';
import { ClientOnly } from '@/components/providers/ClientOnly';
import dynamic from 'next/dynamic';

const AuthProvider = dynamic(() => import('@/components/providers/AuthProvider').then(mod => ({ default: mod.AuthProvider })), { ssr: false });
const Sidebar = dynamic(() => import('@/components/layout/Sidebar').then(mod => ({ default: mod.Sidebar })), { ssr: false });
const Header = dynamic(() => import('@/components/layout/Header').then(mod => ({ default: mod.Header })), { ssr: false });

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  if (isLoginPage) {
    return (
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <AuthProvider>
            {children}
          </AuthProvider>
        </body>
      </html>
    );
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ClientOnly>
          <AuthProvider>
            <div className="flex h-screen overflow-hidden">
              <Sidebar
                isCollapsed={isSidebarCollapsed}
                setIsCollapsed={setIsSidebarCollapsed}
                isMobileMenuOpen={isMobileMenuOpen}
                setIsMobileMenuOpen={setIsMobileMenuOpen}
              />
              <div
                className="flex flex-col flex-1 transition-all duration-300 w-full"
              >
                <div
                  className={cn(
                    "flex flex-col h-full transition-all duration-300",
                    isSidebarCollapsed ? "lg:ml-20" : "lg:ml-64"
                  )}
                >
                  <Header onMenuClick={() => setIsMobileMenuOpen(true)} />
                  <main className="flex-1 overflow-y-auto bg-background">
                    <div className="container mx-auto p-4 md:p-6">
                      {children}
                    </div>
                  </main>
                </div>
              </div>
            </div>
          </AuthProvider>
        </ClientOnly>
      </body>
    </html>
  );
}