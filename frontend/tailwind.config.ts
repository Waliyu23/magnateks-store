import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
          50: '#FFF5F2',
          100: '#FFE8E0',
          200: '#FFD5C7',
          300: '#FFB89D',
          400: '#FF8F62',
          500: '#FF6B35',
          600: '#E64D1A',
          700: '#C23A0F',
          800: '#9F3110',
          900: '#822C11',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
          50: '#E6F2F7',
          100: '#CCE5EF',
          200: '#99CBE0',
          300: '#66B0D0',
          400: '#3396C1',
          500: '#004E89',
          600: '#003E6E',
          700: '#002F53',
          800: '#001F37',
          900: '#00101C',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
          50: '#FFFBEB',
          100: '#FFF3C4',
          200: '#FFE68A',
          300: '#FFD24F',
          400: '#F7B801',
          500: '#E5A800',
          600: '#C28600',
          700: '#9F6B00',
          800: '#7D5200',
          900: '#5C3B00',
        },
        success: {
          DEFAULT: '#06D6A0',
          50: '#E6FBF5',
          100: '#B3F3E0',
          200: '#80EBCC',
          300: '#4DE3B7',
          400: '#1ADBA3',
          500: '#06D6A0',
          600: '#05AB80',
          700: '#048060',
          800: '#035540',
          900: '#022A20',
        },
        error: {
          DEFAULT: '#EF476F',
          50: '#FEE7EC',
          100: '#FCC2D1',
          200: '#FA9DB5',
          300: '#F87899',
          400: '#F65D84',
          500: '#EF476F',
          600: '#D93A5F',
          700: '#C32D4F',
          800: '#AD203F',
          900: '#97132F',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-cabinet-grotesk)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-out': {
          from: { opacity: '1' },
          to: { opacity: '0' },
        },
        'slide-in-from-top': {
          from: { transform: 'translateY(-100%)' },
          to: { transform: 'translateY(0)' },
        },
        'slide-in-from-bottom': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.3s ease-in-out',
        'fade-out': 'fade-out 0.3s ease-in-out',
        'slide-in-top': 'slide-in-from-top 0.3s ease-out',
        'slide-in-bottom': 'slide-in-from-bottom 0.3s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
