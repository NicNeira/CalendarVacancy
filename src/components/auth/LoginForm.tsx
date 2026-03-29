'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        setLoading(false);

        if (!res.ok) {
            setError(data.error ?? 'Error al iniciar sesión');
            return;
        }

        router.push('/');
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-sm">
            <h1 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-300 dark:from-green-300 dark:to-white">
                Iniciar sesión
            </h1>

            {error && <p className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/20 rounded p-2">{error}</p>}

            <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 dark:bg-green-600 dark:hover:bg-green-700 text-white font-semibold rounded py-2 transition-colors disabled:opacity-50"
            >
                {loading ? 'Ingresando...' : 'Ingresar'}
            </button>

            <p className="text-sm text-center text-gray-500">
                ¿No tienes cuenta?{' '}
                <Link href="/register" className="text-blue-600 dark:text-green-400 hover:underline">
                    Regístrate
                </Link>
            </p>
        </form>
    );
}
