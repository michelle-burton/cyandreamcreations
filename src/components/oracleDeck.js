import source from '../assets/oracle/source.md?raw'

const art = import.meta.glob('../assets/site-ornaments/*-OracleCard_Web.png', { eager: true, query: '?url', import: 'default' })
const artById = Object.fromEntries(Object.entries(art).map(([path, url]) => [Number(path.match(/\/(\d{2})-/)[1]), url]))
// The web exports for VII and IX are named for the opposite card.
const faces = { ...artById, 7: artById[9], 9: artById[7] }
export const houseLight = {
  'House of the Sun': '#ffbc4e',
  'House of the Moon': '#7ce6ff',
  'House of Creation': '#ea93ff',
  'House of the Void': '#8981ff',
  'All four Houses': '#91f5ed',
}
const houses = [['☀','House of the Sun'], ['🌙','House of the Moon'], ['🌀','House of Creation'], ['🌌','House of the Void']]
const numerals = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')
export const cards = Array.from(source.matchAll(/^### ([0IVX]+) · (.*?) — (.*?)\n([\s\S]*?)(?=\n### |\n---)/gm), ([,numeral,name,symbols,body]) => {
  const meanings = Object.fromEntries(Array.from(body.matchAll(/^- \*\*(\w+):\*\* (.*)$/gm), ([,key,value]) => [key.toLowerCase(),value]))
  const matches = houses.filter(([symbol]) => symbols.includes(symbol))
  return { numeral, name, art: faces[numerals.indexOf(numeral)], house:matches.length === 1 ? matches[0][1] : 'All four Houses', ...meanings }
})
