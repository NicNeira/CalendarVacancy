import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/password';
import { signToken, COOKIE_NAME } from '@/lib/auth';
import { MEMBER_COLORS } from '@/lib/colors';

export async function POST(request: NextRequest) {
    try {
        const { email, password, name, teamAction, teamName, joinCode } = await request.json();

        if (!email || !password || !name || !teamAction) {
            return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
        }

        if (password.length < 8) {
            return NextResponse.json({ error: 'La contraseña debe tener al menos 8 caracteres' }, { status: 400 });
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return NextResponse.json({ error: 'El email ya está registrado' }, { status: 409 });
        }

        const hashedPassword = await hashPassword(password);

        if (teamAction === 'create') {
            if (!teamName) return NextResponse.json({ error: 'Nombre del equipo requerido' }, { status: 400 });

            const user = await prisma.user.create({ data: { email, password: hashedPassword, name } });
            const team = await prisma.team.create({ data: { name: teamName, joinCode: crypto.randomUUID() } });
            await prisma.teamMember.create({
                data: { userId: user.id, teamId: team.id, role: 'LEADER', color: MEMBER_COLORS[0] }
            });

            const token = await signToken({ userId: user.id, email: user.email, name: user.name, teamId: team.id, role: 'LEADER' });
            const response = NextResponse.json({ ok: true });
            response.cookies.set(COOKIE_NAME, token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
            return response;
        }

        if (teamAction === 'join') {
            if (!joinCode) return NextResponse.json({ error: 'Código del equipo requerido' }, { status: 400 });

            const team = await prisma.team.findUnique({ where: { joinCode } });
            if (!team) return NextResponse.json({ error: 'Equipo no encontrado' }, { status: 404 });

            const memberCount = await prisma.teamMember.count({ where: { teamId: team.id } });
            const color = MEMBER_COLORS[memberCount % MEMBER_COLORS.length];

            const user = await prisma.user.create({ data: { email, password: hashedPassword, name } });
            await prisma.teamMember.create({ data: { userId: user.id, teamId: team.id, role: 'MEMBER', color } });

            const token = await signToken({ userId: user.id, email: user.email, name: user.name, teamId: team.id, role: 'MEMBER' });
            const response = NextResponse.json({ ok: true });
            response.cookies.set(COOKIE_NAME, token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
            return response;
        }

        return NextResponse.json({ error: 'teamAction inválido' }, { status: 400 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
    }
}
