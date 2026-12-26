import secoes from '../data/Secoes.json'
import textosInformacoes from '../data/Informacoes.json'
import textosPiloto from '../data/Piloto.json'
import textosHobbies from '../data/Hobbies.json'
import textosTrofeus from '../data/Trofeus.json'
import textosGaragem from '../data/Garagem.json'
import equipes from '../data/Equipes.json'
import gpAtual from '../data/Temporada.json'
import textosRadio from '../data/Radio.json'
import { calcularIdade, completarPeriodo, montarEtapas, montarPiloto, periodo } from './calculos.js'

export const piloto = montarPiloto(textosPiloto)
export const hobbies = { ...secoes.hobbies, ...textosHobbies }
export const trofeus = { ...secoes.trofeus, ...textosTrofeus }
export const garagem = { ...secoes.garagem, ...textosGaragem }
export const temporada = { ...secoes.temporada, etapas: montarEtapas(gpAtual) }
export const radio = { ...secoes.radio, ...textosRadio }

export const Trabalhos = equipes.filter((equipe) => equipe.tipo === 'trabalho')
export const Ensinos = equipes.filter((equipe) => equipe.tipo === 'academia').map(completarPeriodo)

export const Informacoes = {
  ...textosInformacoes,
  numero: calcularIdade(textosInformacoes.nascimento),
  periodo,

  cidade: piloto.cidade,
  estado: piloto.estado,
  instituicao: piloto.equipe,
  bacharelal: piloto.categoria,
}
