import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1a2635',
          secondary: 'rgba(26,38,53,0.55)',
          dim: 'rgba(26,38,53,0.35)',
          border: 'rgba(26,38,53,0.15)',
          'border-hover': 'rgba(26,38,53,0.4)',
        },
        accent: {
          DEFAULT: '#1d4ed8',
          hover: '#1e40af',
          warm: '#c45c00',
        },
        bg: {
          DEFAULT: '#C9D4DA',
          card: '#dce4e9',
          dark: '#bcc8cf',
        },
      },
      fontFamily: {
        mono: ['"Courier New"', 'Courier', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
