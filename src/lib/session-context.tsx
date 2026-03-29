'use client';
import { createContext, useContext } from 'react';
import type { SessionPayload } from '@/lib/auth';

const SessionContext = createContext<SessionPayload | null>(null);

export function SessionProvider({ children, session }: { children: React.ReactNode; session: SessionPayload | null }) {
    return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession() {
    return useContext(SessionContext);
}
