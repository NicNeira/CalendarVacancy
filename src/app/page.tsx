import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CalendarShell } from '@/components/CalendarShell';

export default async function Home() {
    const session = await getSession();
    if (!session) redirect('/login');

    const teamData = session.teamId
        ? await prisma.team.findUnique({
              where: { id: session.teamId },
              include: {
                  members: {
                      include: {
                          user: { select: { id: true, name: true, email: true } },
                          vacations: { orderBy: { startDate: 'asc' } }
                      }
                  }
              }
          })
        : null;

    return <CalendarShell session={session} teamData={teamData} />;
}
