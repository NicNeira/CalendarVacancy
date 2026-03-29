'use client';
import { createContext, useContext } from 'react';

export interface VacationEntry {
    memberName: string;
    color: string;
    status: string;
    vacationId: number;
}

interface VacationContextValue {
    vacationMap: Map<string, VacationEntry[]>;
}

const VacationContext = createContext<VacationContextValue>({ vacationMap: new Map() });

export function VacationProvider({ children, vacationMap }: { children: React.ReactNode; vacationMap: Map<string, VacationEntry[]> }) {
    return <VacationContext.Provider value={{ vacationMap }}>{children}</VacationContext.Provider>;
}

export const useVacationContext = () => useContext(VacationContext);
