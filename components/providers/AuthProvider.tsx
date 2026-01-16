'use client';

import { SessionProvider, useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useStore } from '@/store/useStore';

function AuthHandler({ children }: { children: React.ReactNode }) {
    const { data: session, status } = useSession();

    useEffect(() => {
        const setUser = useStore.getState().setUser;
        if (status === 'authenticated' && session?.user) {
            setUser({
                id: (session.user as any).id,
                email: session.user.email || undefined,
                name: session.user.name || undefined,
            });
        } else if (status === 'unauthenticated') {
            setUser(null);
        }
    }, [session, status]);

    return <>{children}</>;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            <AuthHandler>{children}</AuthHandler>
        </SessionProvider>
    );
}
