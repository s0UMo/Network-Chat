/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#0b1326',
          surface: '#0b1326',
          'surface-dim': '#0b1326',
          'surface-bright': '#31394d',
          'surface-lowest': '#060e20',
          'surface-low': '#131b2e',
          'surface-container': '#171f33',
          'surface-high': '#222a3d',
          'surface-highest': '#2d3449',
          'on-surface': '#dae2fd',
          'on-surface-variant': '#cbc3d7',
          'inverse-surface': '#dae2fd',
          'inverse-on-surface': '#283044',
          outline: '#958ea0',
          'outline-variant': '#494454',
          'surface-tint': '#d0bcff',
          primary: '#d0bcff',
          'on-primary': '#3c0091',
          'primary-container': '#a078ff',
          'on-primary-container': '#340080',
          'inverse-primary': '#6d3bd7',
          secondary: '#adc6ff',
          'on-secondary': '#002e6a',
          'secondary-container': '#0566d9',
          'on-secondary-container': '#e6ecff',
          tertiary: '#4edea3',
          'on-tertiary': '#003824',
          'tertiary-container': '#00a572',
          'on-tertiary-container': '#00311f',
          error: '#ffb4ab',
          'on-error': '#690005',
          'error-container': '#93000a',
          'on-error-container': '#ffdad6',
          'primary-fixed': '#e9ddff',
          'primary-fixed-dim': '#d0bcff',
          'on-primary-fixed': '#23005c',
          'on-primary-fixed-variant': '#5516be',
          'secondary-fixed': '#d8e2ff',
          'secondary-fixed-dim': '#adc6ff',
          'on-secondary-fixed': '#001a42',
          'on-secondary-fixed-variant': '#004395',
          'tertiary-fixed': '#6ffbbe',
          'tertiary-fixed-dim': '#4edea3',
          'on-tertiary-fixed': '#002113',
          'on-tertiary-fixed-variant': '#005236',
        },
        stitch: {
          dark: {
            bg: '#0b0d11',
            surface: '#14171f',
            card: '#1e222e',
            border: 'rgba(255, 255, 255, 0.08)',
          },
          light: {
            bg: '#f8f9fa',
            surface: '#ffffff',
            card: '#f1f3f4',
            border: '#dadce0',
          },
          accent: {
            blue: '#4285f4',
            purple: '#a04ef6',
            pink: '#e244b7',
          }
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-right': 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-left': 'slideInLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
