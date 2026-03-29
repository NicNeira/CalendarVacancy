'use client';
import { eachDayOfInterval, format, isSameDay, parseISO } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { SessionPayload } from '@/lib/auth';
import { feriadosChile2025, feriadosChile2026 } from '@/utils/utils';
import { Calendar } from './Calendar';
import { HolidaysSidebar } from './HolidaysSidebar';
import { TeamPanel } from './TeamPanel';
import { ToogleButton } from './ui/ToogleButton';

const feriadosChile = [...feriadosChile2025, ...feriadosChile2026].map(f => ({ date: f.fecha }));

interface Vacation {
    id: number;
    startDate: string;
    endDate: string;
    status: string;
}

interface Member {
    id: number;
    userId: number;
    color: string;
    role: string;
    user: { id: number; name: string; email: string };
    vacations: Vacation[];
}

interface TeamData {
    id: number;
    name: string;
    joinCode: string;
    members: Member[];
}

interface CalendarShellProps {
    session: SessionPayload;
    teamData: TeamData | null;
}

function countWorkingDays(from: Date, to: Date, daysWeek: number[]) {
    const days = eachDayOfInterval({ start: from, end: to });
    return days.filter(day => !daysWeek.includes(day.getDay()) && !feriadosChile.some(f => isSameDay(parseISO(f.date), day))).length;
}

export function CalendarShell({ session, teamData }: CalendarShellProps) {
    const router = useRouter();
    const [daysWeek, setDaysWeek] = useState([0, 6]);
    const [selectedRange, setSelectedRange] = useState<{ from?: Date; to?: Date }>({});
    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const workingDaysCount = selectedRange.from && selectedRange.to ? countWorkingDays(selectedRange.from, selectedRange.to, daysWeek) : 0;

    const navigateToHoliday = (dateStr: string) => {
        const date = new Date(dateStr + ' 00:00:00');
        setCurrentMonth(date);
        setCurrentYear(date.getFullYear());
    };

    const handleMonthChange = (month: Date) => {
        setCurrentMonth(month);
        setCurrentYear(month.getFullYear());
    };

    const handleSubmitVacation = async () => {
        if (!selectedRange.from || !selectedRange.to) return;
        setSubmitError(null);
        setIsSubmitting(true);

        const res = await fetch('/api/vacations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                startDate: format(selectedRange.from, 'yyyy-MM-dd'),
                endDate: format(selectedRange.to, 'yyyy-MM-dd')
            })
        });

        setIsSubmitting(false);

        if (!res.ok) {
            const data = await res.json();
            setSubmitError(data.error ?? 'Error al solicitar vacaciones');
            return;
        }

        setSelectedRange({});
        router.refresh();
    };

    const handleApprove = async (vacationId: number) => {
        await fetch(`/api/vacations/${vacationId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'APPROVED' })
        });
        router.refresh();
    };

    const handleReject = async (vacationId: number) => {
        await fetch(`/api/vacations/${vacationId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'REJECTED' })
        });
        router.refresh();
    };

    const handleRemoveMember = async (memberId: number) => {
        await fetch(`/api/teams/${session.teamId}/members/${memberId}`, { method: 'DELETE' });
        router.refresh();
    };

    const handleAddMember = async (email: string) => {
        const res = await fetch(`/api/teams/${session.teamId}/members`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        if (!res.ok) {
            const data = await res.json();
            alert(data.error ?? 'Error al agregar miembro');
            return;
        }
        router.refresh();
    };

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    };

    // Flatten team vacations for calendar display
    const teamVacations = (teamData?.members ?? []).flatMap(member =>
        member.vacations.map(v => ({
            startDate: v.startDate,
            endDate: v.endDate,
            status: v.status,
            color: member.color,
            memberName: member.user.name,
            vacationId: v.id
        }))
    );

    return (
        <div className="min-h-screen bg-white dark:bg-[#212121] dark:text-white transition-colors duration-200">
            <ToogleButton />
            <HolidaysSidebar currentYear={currentYear} onNavigate={navigateToHoliday} />

            <main className="ml-72 mr-80 p-8 flex flex-col items-center">
                <div className="mb-5">
                    <div className="text-4xl font-bold sm:text-6xl text-center flex justify-center">
                        <span className="p-4">🏝️</span>
                        <h1 className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-300 dark:from-green-300 dark:to-white p-4">Vacancy Planner</h1>
                    </div>
                    <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                        Hola, <span className="font-semibold">{session.name}</span>
                        {session.role === 'LEADER' && <span className="ml-1 text-yellow-500">👑 Líder</span>}
                    </p>
                </div>

                <Calendar
                    daysWeek={daysWeek}
                    selectedRange={selectedRange}
                    currentMonth={currentMonth}
                    teamVacations={teamVacations}
                    onRangeSelect={setSelectedRange}
                    onMonthChange={handleMonthChange}
                    onDaysWeekChange={setDaysWeek}
                    workingDaysCount={workingDaysCount}
                />

                {/* Botón solicitar vacaciones */}
                {session.teamId && (
                    <div className="mt-4 flex flex-col items-center gap-2">
                        {submitError && <p className="text-red-500 text-sm">{submitError}</p>}
                        <button
                            onClick={handleSubmitVacation}
                            disabled={!selectedRange.from || !selectedRange.to || isSubmitting || workingDaysCount === 0}
                            className="bg-blue-600 hover:bg-blue-700 dark:bg-green-600 dark:hover:bg-green-700 text-white font-semibold rounded px-6 py-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Enviando...' : `Solicitar ${workingDaysCount > 0 ? workingDaysCount + ' días de ' : ''}vacaciones`}
                        </button>
                    </div>
                )}
            </main>

            <TeamPanel
                teamData={teamData}
                currentUserId={session.userId}
                currentRole={session.role}
                onApprove={handleApprove}
                onReject={handleReject}
                onRemoveMember={handleRemoveMember}
                onAddMember={handleAddMember}
                onLogout={handleLogout}
                onNavigate={navigateToHoliday}
            />
        </div>
    );
}
