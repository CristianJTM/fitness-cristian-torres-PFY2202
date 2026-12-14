/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // «El Marcador» — fondo frío con leve tinte verdoso, tinta casi negra.
        // Se llama `papel` (no `base`) para no chocar con text-base de tamaño.
        papel: '#F2F3EE',
        tinta: '#1A1C1F',
        pulso: '#C93A2B',
        fuerza: '#33506B',
        flex: '#5F7A58',
        hiit: '#D98E04',
      },
      fontFamily: {
        display: ['Anton', 'Impact', 'sans-serif'],
        sans: ['Archivo', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        numeral: ['clamp(2.75rem, 8vw, 5rem)', { lineHeight: '0.9', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        papel: '0 1px 0 0 #1A1C1F',
      },
    },
  },
  plugins: [],
}
