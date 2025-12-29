/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // CodeTeacher custom colors
        'ct-bg': 'var(--ct-bg)',
        'ct-surface': 'var(--ct-surface)',
        'ct-border': 'var(--ct-border)',
        'ct-text': 'var(--ct-text)',
        'ct-text-secondary': 'var(--ct-text-secondary)',
        'ct-primary': 'var(--ct-primary)',
        'ct-accent': 'var(--ct-accent)',
        // Explanation section colors
        'ct-purpose': 'var(--ct-purpose)',
        'ct-token': 'var(--ct-token)',
        'ct-param': 'var(--ct-param)',
        'ct-concept': 'var(--ct-concept)',
      },
      fontFamily: {
        'mono': ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
