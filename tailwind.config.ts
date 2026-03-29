import type { Config } from 'tailwindcss';

export default {
    content: ['./src/pages/**/*.{js,ts,jsx,tsx,mdx}', './src/components/**/*.{js,ts,jsx,tsx,mdx}', './src/app/**/*.{js,ts,jsx,tsx,mdx}'],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                background: 'var(--background)',
                foreground: 'var(--foreground)'
            }
        }
    },
    safelist: [
        'bg-rose-300',
        'bg-orange-300',
        'bg-amber-300',
        'bg-lime-300',
        'bg-emerald-300',
        'bg-cyan-300',
        'bg-sky-300',
        'bg-violet-300',
        'bg-pink-300',
        'bg-fuchsia-300'
    ],
    plugins: []
} satisfies Config;
