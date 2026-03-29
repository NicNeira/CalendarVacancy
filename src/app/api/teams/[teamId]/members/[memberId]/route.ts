import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ teamId: string; memberId: string }> }) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    if (session.role !== 'LEADER') return NextResponse.json({ error: 'Solo el líder puede eliminar miembros' }, { status: 403 });

    const { teamId, memberId } = await params;
    if (session.teamId !== Number(teamId)) return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });

    const member = await prisma.teamMember.findUnique({ where: { id: Number(memberId) } });
    if (!member || member.teamId !== Number(teamId)) return NextResponse.json({ error: 'Miembro no encontrado' }, { status: 404 });
    if (member.userId === session.userId) return NextResponse.json({ error: 'No puedes eliminarte a ti mismo' }, { status: 400 });

    await prisma.teamMember.delete({ where: { id: Number(memberId) } });
    return NextResponse.json({ ok: true });
}
