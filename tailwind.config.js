/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#FAF9F6',
          surface: '#FFFFFF',
          muted: '#F3F1EC',
          ink: '#141414',
          subtle: '#5C5C5C',
          border: '#E5E3DC',
          accent: '#9A3B26',
          accentHover: '#7D2E1D',
          accentSoft: '#F9ECE9',
          success: '#166534',
          warning: '#B45309',
          danger: '#B91C1C',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px -2px rgba(20, 20, 20, 0.05)',
        elevated: '0 12px 32px -8px rgba(20, 20, 20, 0.12)',
      },
      borderRadius: {
        sm: '0.25rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
      },
    },
  },
  plugins: [],
}
