'use client';
import { feriadosChile2025, feriadosChile2026 } from '@/utils/utils';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

const feriadosChile = [...feriadosChile2025, ...feriadosChile2026].map(f => ({ date: f.fecha, nombre: f.nombre }));

const dayLabel: Record<number, string> = { 1: 'lun', 2: 'mar', 3: 'mié', 4: 'jue', 5: 'vie' };

interface HolidaysSidebarProps {
    currentYear: number;
    onNavigate: (dateStr: string) => void;
}

export function HolidaysSidebar({ currentYear, onNavigate }: HolidaysSidebarProps) {
    const yearHolidays = feriadosChile.filter(f => new Date(f.date + ' 00:00:00').getFullYear() === currentYear);

    const adjacentToWeekend = yearHolidays.filter(f => {
        const day = new Date(f.date + ' 00:00:00').getDay();
        return day === 5 || day === 1;
    });

    const midWeekHolidays = yearHolidays.filter(f => {
        const day = new Date(f.date + ' 00:00:00').getDay();
        return day === 2 || day === 3 || day === 4;
    });

    return (
        <div className="fixed left-0 top-0 h-screen w-72 flex flex-col gap-4 overflow-y-auto p-4 bg-white dark:bg-[#212121] border-r border-gray-200 dark:border-gray-700 text-sm z-10">
            <div>
                <h2 className="font-bold text-base mb-2 border-b border-gray-300 dark:border-gray-600 pb-1">Feriados {currentYear}</h2>
                <ul className="flex flex-col gap-1">
                    {yearHolidays.map(f => (
                        <li
                            key={f.date}
                            className="flex gap-2 cursor-pointer rounded px-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => onNavigate(f.date)}
                        >
                            <span className="text-gray-500 dark:text-gray-400 shrink-0 capitalize w-12">
                                {format(parseISO(f.date), 'dd MMM', { locale: es })}
                            </span>
                            <span>{f.nombre}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <h2 className="font-bold text-base mb-2 border-b border-orange-300 dark:border-orange-600 pb-1 text-orange-600 dark:text-orange-400">
                    Colindan fin de semana
                </h2>
                {adjacentToWeekend.length === 0 ? (
                    <p className="text-gray-400">Ninguno</p>
                ) : (
                    <ul className="flex flex-col gap-1">
                        {adjacentToWeekend.map(f => {
                            const d = new Date(f.date + ' 00:00:00');
                            return (
                                <li
                                    key={f.date}
                                    className="flex gap-2 cursor-pointer rounded px-1 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                                    onClick={() => onNavigate(f.date)}
                                >
                                    <span className="text-orange-500 shrink-0 capitalize w-12">
                                        {format(d, 'dd MMM', { locale: es })}
                                    </span>
                                    <span>
                                        {f.nombre}
                                        <span className="ml-1 text-xs text-gray-400">({dayLabel[d.getDay()]})</span>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            <div>
                <h2 className="font-bold text-base mb-2 border-b border-blue-300 dark:border-blue-600 pb-1 text-blue-600 dark:text-blue-400">
                    En medio de semana
                </h2>
                {midWeekHolidays.length === 0 ? (
                    <p className="text-gray-400">Ninguno</p>
                ) : (
                    <ul className="flex flex-col gap-1">
                        {midWeekHolidays.map(f => {
                            const d = new Date(f.date + ' 00:00:00');
                            return (
                                <li
                                    key={f.date}
                                    className="flex gap-2 cursor-pointer rounded px-1 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                    onClick={() => onNavigate(f.date)}
                                >
                                    <span className="text-blue-500 shrink-0 capitalize w-12">
                                        {format(d, 'dd MMM', { locale: es })}
                                    </span>
                                    <span>
                                        {f.nombre}
                                        <span className="ml-1 text-xs text-gray-400">({dayLabel[d.getDay()]})</span>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}
