/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: 'rgb(var(--tenant-primary-rgb, 37 99 235) / <alpha-value>)',
          secondary: 'rgb(var(--tenant-secondary-rgb, 79 70 229) / <alpha-value>)',
          accent: 'rgb(var(--tenant-accent-rgb, 16 185 129) / <alpha-value>)',
        },
        himgiri: {
          primary: 'rgb(var(--tenant-primary-rgb, 37 99 235) / <alpha-value>)',
          'primary-light': 'rgb(var(--tenant-primary-rgb, 37 99 235) / 0.12)',
          'primary-dark': 'color-mix(in srgb, var(--tenant-primary, #1e40af) 82%, black)',
          success: 'rgb(var(--tenant-accent-rgb, 16 185 129) / <alpha-value>)',
          'success-light': '#ecfdf5',
          'success-dark': '#065f46',
          danger: '#ef4444',
          'danger-light': '#fef2f2',
          'danger-dark': '#991b1b',
          warning: '#f59e0b',
          'warning-light': '#fffbeb',
          'warning-dark': '#92400e',
          secondary: '#64748b',
          'secondary-light': '#f1f5f9',
          'secondary-dark': '#334155',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
