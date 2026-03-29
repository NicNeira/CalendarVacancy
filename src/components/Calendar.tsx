'use client';
import { feriadosChile2025, feriadosChile2026 } from '@/utils/utils';
import { eachDayOfInterval, format, isSameDay, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { DateRange, DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { VacationProvider, type VacationEntry } from './calendar/VacationContext';
import { VacationDayButton } from './calendar/VacationDayButton';

const feriadosChile = [...feriadosChile2025, ...feriadosChile2026].map(f => ({ date: f.fecha }));

interface TeamVacation {
    startDate: string;
    endDate: string;
    status: string;
    color: string;
    memberName: string;
    vacationId: number;
}

interface CalendarProps {
    daysWeek: number[];
    selectedRange: { from?: Date; to?: Date };
    currentMonth: Date;
    teamVacations: TeamVacation[];
    onRangeSelect: (range: { from?: Date; to?: Date }) => void;
    onMonthChange: (month: Date) => void;
    onDaysWeekChange: (daysWeek: number[]) => void;
    workingDaysCount: number;
}

export function Calendar({ daysWeek, selectedRange, currentMonth, teamVacations, onRangeSelect, onMonthChange, onDaysWeekChange, workingDaysCount }: CalendarProps) {
    const specialDay = feriadosChile.map(d => new Date(d.date + ' 00:00:00'));

    const daysDisabled = (date: Date) => {
        return daysWeek.includes(date.getDay()) || feriadosChile.some(f => isSameDay(parseISO(f.date), date));
    };

    const disabledDayWeek = (day: number) => {
        let daysFilter: number[];
        if (daysWeek.includes(day)) {
            daysFilter = daysWeek.filter(d => d !== day);
        } else {
            daysFilter = [...daysWeek, day];
        }
        onDaysWeekChange(daysFilter);
    };

    // Build vacation map for multi-user display
    const vacationMap = new Map<string, VacationEntry[]>();
    for (const v of teamVacations) {
        try {
            const days = eachDayOfInterval({
                start: new Date(v.startDate + ' 00:00:00'),
                end: new Date(v.endDate + ' 00:00:00')
            });
            for (const day of days) {
                const key = format(day, 'yyyy-MM-dd');
                const existing = vacationMap.get(key) ?? [];
                vacationMap.set(key, [...existing, { memberName: v.memberName, color: v.color, status: v.status, vacationId: v.vacationId }]);
            }
        } catch {
            // skip invalid ranges
        }
    }

    return (
        <>
            <div className="flex gap-5 justify-around mb-2">
                <span>Fecha de inicio: {selectedRange?.from ? selectedRange.from.toLocaleDateString() : 'dd/mm/yyyy'}</span>
                <span>Fecha de término: {selectedRange?.to ? selectedRange.to.toLocaleDateString() : 'dd/mm/yyyy'}</span>
            </div>

            <div className="text-black bg-blue-200 dark:bg-green-200 text-center rounded p-3 my-3 font-semibold">
                Estás solicitando <span className="font-bold text-green-500 dark:text-blue-500">{workingDaysCount} </span>días hábiles de vacaciones
            </div>

            <VacationProvider vacationMap={vacationMap}>
                <DayPicker
                    components={{ DayButton: VacationDayButton }}
                    modifiers={{ special: specialDay }}
                    modifiersClassNames={{ special: 'text-red-500 font-bold' }}
                    modifiersStyles={{}}
                    style={{ '--rdp-day-width': '48px', '--rdp-day-height': '48px' } as React.CSSProperties}
                    classNames={{
                        day: 'rounded-lg hover:bg-opacity-50 border-2 border-white dark:border-[#212121] transition-colors duration-200',
                        selected: 'border-transparent bg-red-200',
                        range_end: 'bg-red-200',
                        range_middle: 'bg-red-200',
                        range_start: 'bg-red-200',
                        disabled: '!bg-gray-200 text-gray-500',
                        today: 'font-bold'
                    }}
                    locale={es}
                    disabled={daysDisabled}
                    numberOfMonths={2}
                    mode="range"
                    month={currentMonth}
                    selected={selectedRange as DateRange}
                    onSelect={range => onRangeSelect({ from: range?.from ?? undefined, to: range?.to ?? undefined })}
                    onMonthChange={onMonthChange}
                />
            </VacationProvider>

            {/* <details className="mt-2">
                <summary>Config</summary>
                <div>
                    {['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabados'].map((day, i) => (
                        <div key={i} className="flex gap-5 justify-between w-[200px]">
                            <label className="bg-blue-200 w-full" htmlFor={day}>
                                {day}
                            </label>
                            <input id={day} type="checkbox" className="w-5 h-5" onClick={() => disabledDayWeek(i)} />
                        </div>
                    ))}
                </div>
            </details> */}
        </>
    );
}
