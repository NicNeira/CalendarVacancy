'use client';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';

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

interface TeamPanelProps {
    teamData: TeamData | null;
    currentUserId: number;
    currentRole: 'LEADER' | 'MEMBER' | null;
    onApprove: (vacationId: number) => Promise<void>;
    onReject: (vacationId: number) => Promise<void>;
    onRemoveMember: (memberId: number) => Promise<void>;
    onAddMember: (email: string) => Promise<void>;
    onLogout: () => Promise<void>;
    onNavigate: (dateStr: string) => void;
}

const STATUS_LABELS: Record<string, { label: string; classes: string }> = {
    PENDING: { label: 'Pendiente', classes: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' },
    APPROVED: { label: 'Aprobado', classes: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' },
    REJECTED: { label: 'Rechazado', classes: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' }
};

function formatRange(start: string, end: string) {
    const s = format(new Date(start + ' 00:00:00'), 'dd MMM', { locale: es });
    const e = format(new Date(end + ' 00:00:00'), 'dd MMM', { locale: es });
    return s === e ? s : `${s} – ${e}`;
}

export function TeamPanel({ teamData, currentUserId, currentRole, onApprove, onReject, onRemoveMember, onAddMember, onLogout, onNavigate }: TeamPanelProps) {
    const [addEmail, setAddEmail] = useState('');
    const [addingMember, setAddingMember] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        setAddingMember(true);
        await onAddMember(addEmail);
        setAddEmail('');
        setAddingMember(false);
        setShowAddForm(false);
    };

    return (
        <div className="fixed right-0 top-0 h-screen w-80 flex flex-col overflow-y-auto p-4 bg-white dark:bg-[#212121] border-l border-gray-200 dark:border-gray-700 text-sm z-10">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-gray-700 pb-3">
                <div>
                    <h2 className="font-bold text-base">{teamData ? teamData.name : 'Sin equipo'}</h2>
                    {teamData && (
                        <p className="text-xs text-gray-400 break-all">
                            Código: <span className="font-mono font-bold text-gray-600 dark:text-gray-300">{teamData.joinCode}</span>
                        </p>
                    )}
                </div>
                <button onClick={onLogout} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                    Salir
                </button>
            </div>

            {/* Agregar miembro (solo líder) */}
            {currentRole === 'LEADER' && teamData && (
                <div className="mb-4">
                    {!showAddForm ? (
                        <button
                            onClick={() => setShowAddForm(true)}
                            className="w-full text-sm border border-dashed border-gray-300 dark:border-gray-600 rounded py-1.5 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
                        >
                            + Agregar miembro
                        </button>
                    ) : (
                        <form onSubmit={handleAddMember} className="flex gap-2">
                            <input
                                type="email"
                                required
                                placeholder="email@ejemplo.com"
                                value={addEmail}
                                onChange={e => setAddEmail(e.target.value)}
                                className="flex-1 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-800 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                            />
                            <button type="submit" disabled={addingMember} className="text-xs bg-blue-600 text-white rounded px-2 py-1 disabled:opacity-50">
                                {addingMember ? '...' : 'Agregar'}
                            </button>
                            <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-gray-400 hover:text-gray-600">
                                ✕
                            </button>
                        </form>
                    )}
                </div>
            )}

            {/* Lista de miembros */}
            {teamData ? (
                <div className="flex flex-col gap-4">
                    {teamData.members.map(member => (
                        <div key={member.id} className="flex flex-col gap-2">
                            {/* Info del miembro */}
                            <div className="flex items-center gap-2">
                                <span className={`w-3 h-3 rounded-full shrink-0 ${member.color}`} />
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">
                                        {member.user.name}
                                        {member.userId === currentUserId && <span className="ml-1 text-xs text-gray-400">(tú)</span>}
                                    </p>
                                    <p className="text-xs text-gray-400 truncate">{member.user.email}</p>
                                </div>
                                <span className="text-xs text-gray-400 shrink-0">{member.role === 'LEADER' ? '👑' : ''}</span>
                                {currentRole === 'LEADER' && member.userId !== currentUserId && (
                                    <button
                                        onClick={() => onRemoveMember(member.id)}
                                        className="text-xs text-gray-400 hover:text-red-500 transition-colors shrink-0"
                                        title="Eliminar miembro"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>

                            {/* Vacaciones del miembro */}
                            {member.vacations.length === 0 ? (
                                <p className="text-xs text-gray-400 pl-5">Sin vacaciones registradas</p>
                            ) : (
                                <ul className="flex flex-col gap-1 pl-5">
                                    {member.vacations.map(v => {
                                        const statusInfo = STATUS_LABELS[v.status] ?? STATUS_LABELS.PENDING;
                                        return (
                                            <li key={v.id} className="flex flex-col gap-1 bg-gray-50 dark:bg-gray-800/50 rounded p-1.5">
                                                <div className="flex items-center justify-between gap-1">
                                                    <button
                                                        onClick={() => onNavigate(v.startDate)}
                                                        className="font-mono text-xs capitalize text-left hover:text-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer"
                                                        title="Ir a esta fecha en el calendario"
                                                    >
                                                        {formatRange(v.startDate, v.endDate)}
                                                    </button>
                                                    <span className={`text-xs px-1.5 py-0.5 rounded-full shrink-0 ${statusInfo.classes}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </div>
                                                {/* Acciones del líder sobre vacaciones pendientes */}
                                                {currentRole === 'LEADER' && v.status === 'PENDING' && member.userId !== currentUserId && (
                                                    <div className="flex gap-1">
                                                        <button
                                                            onClick={() => onApprove(v.id)}
                                                            className="flex-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded py-0.5 hover:bg-green-200 transition-colors"
                                                        >
                                                            Aprobar
                                                        </button>
                                                        <button
                                                            onClick={() => onReject(v.id)}
                                                            className="flex-1 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded py-0.5 hover:bg-red-200 transition-colors"
                                                        >
                                                            Rechazar
                                                        </button>
                                                    </div>
                                                )}
                                                {/* El dueño puede eliminar sus propias vacaciones si están pendientes */}
                                                {member.userId === currentUserId && v.status === 'PENDING' && (
                                                    <button
                                                        onClick={async () => {
                                                            await fetch(`/api/vacations/${v.id}`, { method: 'DELETE' });
                                                        }}
                                                        className="text-xs text-gray-400 hover:text-red-500 text-left transition-colors"
                                                    >
                                                        Cancelar solicitud
                                                    </button>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-gray-400 text-center mt-4">No perteneces a ningún equipo.</p>
            )}
        </div>
    );
}
