import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ teamId: string }> }) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

    const { teamId } = await params;
    if (session.teamId !== Number(teamId)) return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });

    const team = await prisma.team.findUnique({
        where: { id: Number(teamId) },
        include: {
            members: {
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    vacations: { orderBy: { startDate: 'asc' } }
                }
            }
        }
    });

    if (!team) return NextResponse.json({ error: 'Equipo no encontrado' }, { status: 404 });

    return NextResponse.json(team);
}
