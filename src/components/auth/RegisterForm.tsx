'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function RegisterForm() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [teamAction, setTeamAction] = useState<'create' | 'join'>('create');
    const [teamName, setTeamName] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, teamAction, teamName, joinCode })
        });

        const data = await res.json();
        setLoading(false);

        if (!res.ok) {
            setError(data.error ?? 'Error al registrarse');
            return;
        }

        router.push('/');
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-sm">
            <h1 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-300 dark:from-green-300 dark:to-white">
                Crear cuenta
            </h1>

            {error && <p className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/20 rounded p-2">{error}</p>}

            <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="name">Nombre</label>
                <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="reg-email">Email</label>
                <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="reg-password">Contraseña (mín. 8 caracteres)</label>
                <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
            </div>

            <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Equipo</span>
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="teamAction" value="create" checked={teamAction === 'create'} onChange={() => setTeamAction('create')} />
                        <span className="text-sm">Crear equipo</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="teamAction" value="join" checked={teamAction === 'join'} onChange={() => setTeamAction('join')} />
                        <span className="text-sm">Unirme a equipo</span>
                    </label>
                </div>

                {teamAction === 'create' && (
                    <input
                        type="text"
                        required
                        placeholder="Nombre del equipo"
                        value={teamName}
                        onChange={e => setTeamName(e.target.value)}
                        className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                )}

                {teamAction === 'join' && (
                    <input
                        type="text"
                        required
                        placeholder="Código del equipo"
                        value={joinCode}
                        onChange={e => setJoinCode(e.target.value)}
                        className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 font-mono text-sm"
                    />
                )}
            </div>

            <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 dark:bg-green-600 dark:hover:bg-green-700 text-white font-semibold rounded py-2 transition-colors disabled:opacity-50"
            >
                {loading ? 'Registrando...' : 'Registrarse'}
            </button>

            <p className="text-sm text-center text-gray-500">
                ¿Ya tienes cuenta?{' '}
                <Link href="/login" className="text-blue-600 dark:text-green-400 hover:underline">
                    Iniciar sesión
                </Link>
            </p>
        </form>
    );
}
