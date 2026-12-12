/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50:'#ecfdf7',100:'#d1fae8',200:'#a5f3d2',300:'#6ee7b7',400:'#34d3a0',500:'#14b88a',600:'#0b9a74',700:'#0a7a5e',800:'#0b6049',900:'#0a4f3d' },
        navy: { 50:'#f1f4f9',100:'#e1e7f1',600:'#233b63',700:'#1a2d4f',800:'#12213d',900:'#0b1630' },
      },
      boxShadow: { soft: '0 1px 2px rgba(16,24,40,.04), 0 2px 8px rgba(16,24,40,.05)', pop: '0 10px 30px rgba(16,24,40,.14)' },
      borderRadius: { xl: '12px', '2xl': '14px' },
      fontSize: { xs: ['11.5px','16px'], sm: ['12.5px','18px'], base: ['13px','19px'] },
    },
  },
  plugins: [],
}
