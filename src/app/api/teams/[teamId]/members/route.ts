import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { MEMBER_COLORS } from '@/lib/colors';

export async function POST(request: NextRequest, { params }: { params: Promise<{ teamId: string }> }) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    if (session.role !== 'LEADER') return NextResponse.json({ error: 'Solo el líder puede agregar miembros' }, { status: 403 });

    const { teamId } = await params;
    if (session.teamId !== Number(teamId)) return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });

    const { email } = await request.json();
    if (!email) return NextResponse.json({ error: 'Email requerido' }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email }, include: { teamMembership: true } });
    if (!user) return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    if (user.teamMembership) return NextResponse.json({ error: 'El usuario ya pertenece a un equipo' }, { status: 409 });

    const memberCount = await prisma.teamMember.count({ where: { teamId: Number(teamId) } });
    const color = MEMBER_COLORS[memberCount % MEMBER_COLORS.length];

    const member = await prisma.teamMember.create({
        data: { userId: user.id, teamId: Number(teamId), role: 'MEMBER', color },
        include: { user: { select: { id: true, name: true, email: true } } }
    });

    return NextResponse.json(member, { status: 201 });
}
