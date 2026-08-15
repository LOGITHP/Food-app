/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#EF4444',
          hover: '#DC2626'
        },
        status: {
          ready: { bg: '#ECFDF5', text: '#10B981' },
          preparing: { bg: '#FFF7ED', text: '#F97316' },
          help: { bg: '#FFF1F2', text: '#F43F5E' },
          waiting: { bg: '#FEF3C7', text: '#F59E0B' },
          seated: { bg: '#EFF6FF', text: '#3B82F6' },
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      }
    },
  },
  plugins: [],
}
