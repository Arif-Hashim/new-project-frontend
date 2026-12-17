/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#090D16',
        surface: { DEFAULT: '#111827', hover: '#161F33' },
        elevated: '#1E293B',
        line: { DEFAULT: '#1E293B', strong: '#334155' },
        primary: '#2563EB',
        accent: '#0EA5E9',
        ink: { DEFAULT: '#F8FAFC', 2: '#94A3B8', 3: '#64748B' },
        success: '#10B981',
        warn: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
