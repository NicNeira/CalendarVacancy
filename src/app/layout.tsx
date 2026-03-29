import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Vacancy Planner',
    description: 'Planificador de vacaciones por equipo'
};

export default function RootLayout({
    children
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
