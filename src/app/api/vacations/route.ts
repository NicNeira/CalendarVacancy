import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    if (!session.teamId) return NextResponse.json({ error: 'Debes pertenecer a un equipo' }, { status: 400 });

    const { startDate, endDate } = await request.json();
    if (!startDate || !endDate) return NextResponse.json({ error: 'Fechas requeridas' }, { status: 400 });
    if (startDate > endDate) return NextResponse.json({ error: 'La fecha de inicio debe ser anterior a la de término' }, { status: 400 });

    const membership = await prisma.teamMember.findUnique({ where: { userId: session.userId } });
    if (!membership) return NextResponse.json({ error: 'Membresía no encontrada' }, { status: 404 });

    const vacation = await prisma.vacation.create({
        data: { teamMemberId: membership.id, startDate, endDate, status: 'PENDING' }
    });

    return NextResponse.json(vacation, { status: 201 });
}
