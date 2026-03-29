'use client';
import { format } from 'date-fns';
import type { DayButtonProps } from 'react-day-picker';
import { useVacationContext } from './VacationContext';

export function VacationDayButton({ day, ...buttonProps }: DayButtonProps) {
    const { vacationMap } = useVacationContext();
    const key = format(day.date, 'yyyy-MM-dd');
    const entries = vacationMap.get(key) ?? [];

    const approved = entries.filter(e => e.status === 'APPROVED');
    const pending = entries.filter(e => e.status === 'PENDING');
    const hasOverlap = approved.length > 1;

    return (
        <button {...buttonProps} className={`${buttonProps.className ?? ''} relative overflow-hidden`}>
            {/* Fondo de color para vacaciones aprobadas */}
            {approved.length === 1 && (
                <span className={`absolute inset-0 ${approved[0].color} opacity-60 z-0`} />
            )}
            {approved.length === 2 && (
                <>
                    <span className={`absolute inset-y-0 left-0 right-1/2 ${approved[0].color} opacity-60 z-0`} />
                    <span className={`absolute inset-y-0 left-1/2 right-0 ${approved[1].color} opacity-60 z-0`} />
                </>
            )}
            {approved.length >= 3 && (
                <>
                    <span className={`absolute inset-y-0 left-0 w-1/3 ${approved[0].color} opacity-60 z-0`} />
                    <span className={`absolute inset-y-0 left-1/3 w-1/3 ${approved[1].color} opacity-60 z-0`} />
                    <span className={`absolute inset-y-0 left-2/3 right-0 ${approved[2].color} opacity-60 z-0`} />
                </>
            )}

            {/* Contenido del día encima del fondo */}
            <span className="relative z-10">{buttonProps.children}</span>

            {/* Barra inferior para vacaciones pendientes */}
            {pending.length > 0 && (
                <span className="absolute bottom-0 left-0 right-0 flex h-1 z-10">
                    {pending.slice(0, 3).map((e, i) => (
                        <span key={i} className={`flex-1 ${e.color} opacity-60`} />
                    ))}
                </span>
            )}

            {/* Dot de solapamiento */}
            {hasOverlap && <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-yellow-400 z-20 border border-white dark:border-[#212121]" />}
        </button>
    );
}
