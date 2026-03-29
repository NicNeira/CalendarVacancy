import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/password';
import { signToken, COOKIE_NAME } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json({ error: 'Email y contraseña requeridos' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            include: { teamMembership: true }
        });

        if (!user || !(await verifyPassword(password, user.password))) {
            return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
        }

        const token = await signToken({
            userId: user.id,
            email: user.email,
            name: user.name,
            teamId: user.teamMembership?.teamId ?? null,
            role: (user.teamMembership?.role as 'LEADER' | 'MEMBER') ?? null
        });

        const response = NextResponse.json({ ok: true });
        response.cookies.set(COOKIE_NAME, token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
        return response;
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
    }
}
