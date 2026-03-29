import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

    const { id } = await params;
    const vacation = await prisma.vacation.findUnique({ where: { id: Number(id) }, include: { teamMember: true } });
    if (!vacation) return NextResponse.json({ error: 'Vacación no encontrada' }, { status: 404 });
    if (vacation.teamMember.userId !== session.userId) return NextResponse.json({ error: 'No autorizado' }, { status: 403 });

    await prisma.vacation.delete({ where: { id: Number(id) } });
    return NextResponse.json({ ok: true });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    if (session.role !== 'LEADER') return NextResponse.json({ error: 'Solo el líder puede aprobar o rechazar vacaciones' }, { status: 403 });

    const { id } = await params;
    const { status } = await request.json();
    if (!['APPROVED', 'REJECTED'].includes(status)) return NextResponse.json({ error: 'Estado inválido' }, { status: 400 });

    const vacation = await prisma.vacation.findUnique({ where: { id: Number(id) }, include: { teamMember: true } });
    if (!vacation) return NextResponse.json({ error: 'Vacación no encontrada' }, { status: 404 });
    if (vacation.teamMember.teamId !== session.teamId) return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });

    const updated = await prisma.vacation.update({ where: { id: Number(id) }, data: { status } });
    return NextResponse.json(updated);
}
