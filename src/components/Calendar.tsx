'use client';
import { feriadosChile2025, feriadosChile2026 } from '@/utils/utils';
import { eachDayOfInterval, format, isSameDay, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';
import { DateRange, DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
// import { useHolidays } from '@/hooks/useHolidays';
// import { LoadingSpinner } from './ui/LoadingSpinner';
// import { CountrySelect } from './ui/CountrySelect';
// import { Country } from '@/utils/utils';

const feriadosChile = [...feriadosChile2025, ...feriadosChile2026].map(f => ({ date: f.fecha, nombre: f.nombre }));

export function Calendar() {
    const [daysWeek, setDaysWeek] = useState([0, 6]);
    const [selectedRange, setSelectedRange] = useState<{
        from?: Date;
        to?: Date;
    }>({});
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

    const navigateToHoliday = (dateStr: string) => {
        const date = new Date(dateStr + ' 00:00:00');
        setCurrentMonth(date);
        setCurrentYear(date.getFullYear());
    };

    // const [selectedCountry, setSelectedCountry] = useState<Country>({
    //     code: 'CL',
    //     name: 'Chile',
    //     flag: '/flags/cl.webp'
    // });
    // const { holidays, loading, error } = useHolidays({ year: 2025, countryCode: selectedCountry.code });
    // const handleCountryChange = (country: Country) => {
    //     setSelectedCountry(country);
    //     setSelectedRange({});
    //     setDaysWeek([0, 6]);
    // };

    const holidays = feriadosChile;

    const countDaysInRange = () => {
        if (selectedRange && selectedRange.from && selectedRange.to) {
            const daysInRange = eachDayOfInterval({
                start: selectedRange.from,
                end: selectedRange.to
            });

            const validDays = daysInRange.filter(day => !daysWeek.includes(day.getDay()) && !holidays.some(holidays => isSameDay(parseISO(holidays.date), day)));
            return validDays.length;
        }
        return 0;
    };

    const daysDisabled = (date: Date) => {
        return daysWeek.includes(date.getDay()) || holidays.some(feriado => isSameDay(parseISO(feriado.date), date));
    };

    const disabledDayWeek = (day: number) => {
        let daysFilter: number[];
        if (daysWeek.includes(day)) {
            daysFilter = daysWeek.filter(d => d !== day);
        } else {
            daysFilter = [...daysWeek, day];
        }
        setDaysWeek(daysFilter);
        countDaysInRange();
    };

    const specialDay = holidays.map(d => new Date(d.date + ' 00:00:00'));
    // const ranges = [
    //     { user: 'juanito', from: new Date('2025-01-02 00:00:00'), to: new Date('2025-01-08 00:00:00'), color: 'bg-red-200' },
    //     { user: 'pacho', from: new Date('2025-01-09 00:00:00'), to: new Date('2025-01-13 00:00:00'), color: 'bg-blue-200' },
    //     { user: 'nico', from: new Date('2025-02-14 00:00:00'), to: new Date('2025-02-21 00:00:00'), color: 'bg-green-200' },
    // ]

    // console.log('holidays', holidays);

    const yearHolidays = feriadosChile.filter(f => new Date(f.date + ' 00:00:00').getFullYear() === currentYear);
    // Feriados que colindan con fin de semana: viernes (toca sábado) o lunes (toca domingo)
    const adjacentToWeekend = yearHolidays.filter(f => {
        const day = new Date(f.date + ' 00:00:00').getDay();
        return day === 5 || day === 1;
    });
    // Feriados en medio de semana: martes, miércoles o jueves
    const midWeekHolidays = yearHolidays.filter(f => {
        const day = new Date(f.date + ' 00:00:00').getDay();
        return day === 2 || day === 3 || day === 4;
    });

    const dayLabel: Record<number, string> = { 1: 'lun', 2: 'mar', 3: 'mié', 4: 'jue', 5: 'vie' };

    return (
        <>
            {/* Panel fijo al borde izquierdo */}
            <div className="fixed left-0 top-0 h-screen w-72 flex flex-col gap-4 overflow-y-auto p-4 bg-white dark:bg-[#212121] border-r border-gray-200 dark:border-gray-700 text-sm">
                <div>
                    <h2 className="font-bold text-base mb-2 border-b border-gray-300 dark:border-gray-600 pb-1">Feriados {currentYear}</h2>
                    <ul className="flex flex-col gap-1">
                        {yearHolidays.map(f => (
                            <li
                                key={f.date}
                                className="flex gap-2 cursor-pointer rounded px-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                                onClick={() => navigateToHoliday(f.date)}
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
                                        onClick={() => navigateToHoliday(f.date)}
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
                                        onClick={() => navigateToHoliday(f.date)}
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

            {/* Calendario principal */}
            <div className="flex flex-col">
                {/* Selector de países comentado: actualmente sólo se usan feriados de Chile */}
                {/* <CountrySelect ... /> */}

                <div className="flex gap-5 justify-around mb-2">
                    <span>Fecha de inicio: {selectedRange && selectedRange.from ? selectedRange.from?.toLocaleDateString() : 'dd/mm/yyyy'}</span>
                    <span>Fecha de término: {selectedRange && selectedRange.to ? selectedRange.to?.toLocaleDateString() : 'dd/mm/yyyy'}</span>
                </div>

                <div className="text-black bg-blue-200 dark:bg-green-200 text-center rounded p-3 my-3 font-semibold">
                    Estás solicitando <span className="font-bold text-green-500 dark:text-blue-500">{countDaysInRange()} </span>días hábiles de vacaciones
                </div>

                <DayPicker
                    modifiers={{
                        special: specialDay
                    }}
                    modifiersClassNames={{
                        special: 'text-red-500 font-bold'
                    }}
                    modifiersStyles={{}}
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
                    onSelect={range =>
                        setSelectedRange({
                            from: range?.from ?? undefined,
                            to: range?.to ?? undefined
                        })
                    }
                    onMonthChange={month => {
                        setCurrentMonth(month);
                        setCurrentYear(month.getFullYear());
                    }}
                />
                <details>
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
                </details>
            </div>
        </>
    );
}
