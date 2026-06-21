/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2563EB', // royal blue
        border: '#E5E7EB', // light-gray lines
        background: '#FFFFFF', // white baseline
        sidebar: '#F8F9FA', // light-gray panel
        chatbg: '#F3F4F6', // soft gray background
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Menlo', 'Monaco', 'Courier New', 'monospace'],
      }
    },
  },
  plugins: [],
}