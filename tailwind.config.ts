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
        amber: {
          DEFAULT: '#ffb830',
          accent: '#ff9820',
          bright: '#ffcc44',
          dim: 'rgba(255,184,48,0.5)',
          border: 'rgba(255,152,32,0.25)',
          subtle: 'rgba(255,152,32,0.08)',
        },
        bg: {
          DEFAULT: '#000000',
          card: 'rgb(12,6,1)',
          warm: 'rgb(4,2,0)',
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
