/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'mono': ['"Share Tech Mono"', 'monospace'],
        'display': ['"Orbitron"', 'sans-serif'],
        'body': ['"Rajdhani"', 'sans-serif'],
      },
      colors: {
        'neon': {
          cyan: '#00f5ff',
          green: '#00ff88',
          purple: '#bf5af2',
          pink: '#ff2d78',
          orange: '#ff6b35',
        },
        'dark': {
          900: '#020408',
          800: '#060d14',
          700: '#0a1628',
          600: '#0f2040',
          500: '#1a3050',
        }
      },
      animation: {
        'glitch': 'glitch 2s infinite',
        'scanline': 'scanline 3s linear infinite',
        'pulse-neon': 'pulseNeon 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'text-flicker': 'textFlicker 1.5s infinite alternate',
        'matrix': 'matrix 20s linear infinite',
      },
      keyframes: {
        glitch: {
          '0%, 100%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)', filter: 'hue-rotate(90deg)' },
          '40%': { transform: 'translate(2px, -2px)' },
          '60%': { transform: 'translate(-1px, 1px)', filter: 'hue-rotate(-90deg)' },
          '80%': { transform: 'translate(1px, -1px)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        pulseNeon: {
          '0%, 100%': { boxShadow: '0 0 5px #00f5ff, 0 0 20px #00f5ff, 0 0 40px #00f5ff' },
          '50%': { boxShadow: '0 0 10px #00f5ff, 0 0 40px #00f5ff, 0 0 80px #00f5ff' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        textFlicker: {
          '0%': { opacity: '0.8' },
          '2%': { opacity: '0.3' },
          '4%': { opacity: '0.9' },
          '8%': { opacity: '0.6' },
          '70%': { opacity: '0.95' },
          '100%': { opacity: '1' },
        },
        matrix: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        }
      }
    },
  },
  plugins: [],
}