import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0A2540',
          cyan: '#00C2FF',
          emerald: '#16E0BD',
          gold: '#E5A93C',
          dark: '#061322',
          surface: '#0D2238',
          card: '#0F2B48',
        },
      },
      fontFamily: {
        heading: ['Poppins', '-apple-system', 'sans-serif'],
        body: ['Inter', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'cyan-glow': '0 0 25px -5px rgba(0, 194, 255, 0.25)',
        'emerald-glow': '0 0 25px -5px rgba(22, 224, 189, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
