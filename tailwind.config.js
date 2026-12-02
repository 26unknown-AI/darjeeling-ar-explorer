/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        tea: {
          50: '#f3f7f2',
          100: '#e2ede0',
          500: '#3f7d4c',
          700: '#275432',
          900: '#16301d',
        },
        himalaya: {
          gold: '#eab308',
          mist: '#e2e8f0',
          slate: '#0f172a',
        },
      },
    },
  },
  plugins: [],
};
