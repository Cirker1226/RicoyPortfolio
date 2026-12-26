import * as trofeus from '../src/admin/regras/regrasTrofeus.js'
import * as projetos from '../src/admin/regras/regrasProjetos.js'
import * as temporada from '../src/admin/regras/regrasTemporada.js'
import * as piloto from '../src/admin/regras/regrasPiloto.js'
import * as hobbies from '../src/admin/regras/regrasHobbies.js'
import * as equipes from '../src/admin/regras/regrasEquipes.js'
import * as radio from '../src/admin/regras/regrasRadio.js'

const TIPOS = {
  trofeus: { arquivo: 'src/data/Trofeus.json', regras: trofeus, mensagem: 'chore: atualiza os troféus' },
  projetos: { arquivo: 'src/data/Garagem.json', regras: projetos, mensagem: 'chore: atualiza os projetos' },
  temporada: { arquivo: 'src/data/Temporada.json', regras: temporada, mensagem: 'chore: atualiza a temporada' },
  piloto: { arquivo: 'src/data/Piloto.json', regras: piloto, mensagem: 'chore: atualiza a ficha do piloto' },
  hobbies: { arquivo: 'src/data/Hobbies.json', regras: hobbies, mensagem: 'chore: atualiza fora das pistas' },
  equipes: { arquivo: 'src/data/Equipes.json', regras: equipes, mensagem: 'chore: atualiza as equipes' },
  radio: { arquivo: 'src/data/Radio.json', regras: radio, mensagem: 'chore: atualiza o rádio' },
}

export function acharTipo(nome) {
  return Object.hasOwn(TIPOS, nome ?? '') ? TIPOS[nome] : null
}

export const TAMANHO_MAXIMO = 4_300_000
const FOTO_MAXIMA = 1_000_000

export class Aviso extends Error {
  constructor(codigo, mensagem) {
    super(mensagem)
    this.codigo = codigo
  }
}

// olha o começo do arquivo para ter certeza de que é mesmo uma foto
function ehFoto(bytes, nome) {
  if (nome.endsWith('.webp')) {
    return bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP'
  }
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
}

export function conferirEnvio(tipo, dados, antiga) {
  const erro = tipo.regras.erroDaLista(dados?.lista)
  if (erro !== '') {
    throw new Aviso(400, erro)
  }
  const listarFotos = tipo.regras.fotosDaLista ?? (() => [])
  const usadas = listarFotos(dados.lista)
  const antigas = listarFotos(antiga)
  const fotos = []
  for (const [nome, base64] of Object.entries(dados.fotos ?? {})) {
    // só entra foto nova e que está em uso: nunca troca um arquivo que já existe
    if (!usadas.includes(nome) || antigas.includes(nome) || typeof base64 !== 'string') {
      throw new Aviso(400, 'Uma das fotos não é válida. Escolha de novo.')
    }
    const bytes = Buffer.from(base64, 'base64')
    if (bytes.length > FOTO_MAXIMA || !ehFoto(bytes, nome)) {
      throw new Aviso(400, 'Uma das fotos não é válida ou é grande demais. Escolha de novo.')
    }
    fotos.push({ nome, bytes })
  }
  for (const nome of usadas) {
    if (!antigas.includes(nome) && !fotos.some((f) => f.nome === nome)) {
      throw new Aviso(400, 'Falta enviar uma das fotos. Escolha de novo.')
    }
  }
  return {
    texto: tipo.regras.textoDoArquivo(dados.lista),
    fotos,
    sobraram: antigas.filter((nome) => !usadas.includes(nome)),
  }
}
