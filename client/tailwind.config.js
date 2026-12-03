/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cg: {
          bg: '#0a1a16',
          bg2: '#0f2a23',
          card: '#0e211c',
          chip: '#16342d',
          input: '#14231e',
          border: 'rgba(255,210,74,0.5)',
          cream: '#f2ead8',
          gold: '#FFD24A',
          goldTop: '#FFE58A',
          goldBot: '#E0A800'
        }
      },
      fontFamily: {
        display: ['"Cinzel"', 'serif'],
        body: ['"Alegreya Sans"', 'system-ui', 'sans-serif'],
        playfair: ['"Playfair Display"', 'serif']
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(201,169,106,0.15), 0 8px 30px rgba(0,0,0,0.35)'
      }
    }
  },
  plugins: []
};
