/** @type {import('tailwindcss').Config} */
/* Tailwind supplies Preflight only (see src/assets/main.css). No utility
   classes are used, so there is no theme to extend: the design tokens are
   plain CSS custom properties in main.css. */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {},
  plugins: [],
}
