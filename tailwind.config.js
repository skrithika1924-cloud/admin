/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B2B50',
          50: '#F0F4F9',
          100: '#D9E3F0',
          600: '#164173',
          700: '#103460',
          800: '#0B2B50',
          900: '#071D38',
        },
        brand: {
          DEFAULT: '#1769AA',
          hover: '#13578E',
          light: '#EBF4FC',
        },
        support: {
          DEFAULT: '#15965A',
          hover: '#117A49',
          dark: '#0C5C36',
          deep: '#083E25',
          light: '#E8F7F0',
        },
        canvas: '#F5F7FA',
        surface: '#FFFFFF',
        borderline: '#E5E7EB',
        ink: {
          DEFAULT: '#172033',
          secondary: '#64748B',
          muted: '#94A3B8',
        },
        status: {
          success: '#16A34A',
          warning: '#F59E0B',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(11, 43, 80, 0.05), 0 1px 2px -1px rgba(11, 43, 80, 0.03)',
        cardHover: '0 10px 25px -5px rgba(11, 43, 80, 0.08), 0 4px 10px -6px rgba(11, 43, 80, 0.04)',
        modal: '0 25px 50px -12px rgba(11, 43, 80, 0.25)',
      },
    },
  },
  plugins: [],
};
