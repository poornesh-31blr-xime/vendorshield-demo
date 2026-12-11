export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50:'#eef4ff',100:'#d9e6ff',200:'#bcd3ff',300:'#8eb6ff',400:'#598dff',500:'#3366ff',600:'#1f47f5',700:'#1834e1',800:'#1a2db6',900:'#1b2c8f',950:'#0f1a4f' },
        ink: { 900:'#0b1220', 800:'#111a2e', 700:'#1c2742' }
      }
    }
  },
  plugins: []
}
