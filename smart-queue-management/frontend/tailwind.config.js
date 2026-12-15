/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#f97316', dark: '#ea580c', light: '#fff7ed' },
        charcoal: '#2b2f36',
        pastel: { yellow: '#fef3c7', blue: '#dbeafe', green: '#dcfce7', peach: '#ffedd5' },
      },
      fontFamily: { sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
