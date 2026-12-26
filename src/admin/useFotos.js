import { useState } from 'react'
import { nomeDaFoto } from './foto.js'

// no site publicado, a foto nova já existe no GitHub alguns minutos antes de aparecer no site
const FOTOS_DO_GITHUB = 'https://raw.githubusercontent.com/Cirker1226/RicoyPortfolio/main/public/'

// cuida das fotos escolhidas que ainda não foram salvas ("pasta" é a de public/)
export default function useFotos(pasta, local) {
  // { 'garagem/nome.webp': 'data:image/webp;base64,...' }
  const [fotos, setFotos] = useState({})

  // onde a foto está: na memória, se acabou de ser escolhida, ou no site
  function enderecoDaFoto(nome) {
    if (nome === '' || nome.startsWith('data:')) {
      return nome
    }
    return fotos[nome] ?? (local ? '/' : FOTOS_DO_GITHUB) + nome
  }

  // guarda as fotos na memória e devolve o nome de cada uma
  function incluirFotos(titulo, novas) {
    const nomes = novas.map((foto) => nomeDaFoto(pasta, titulo, foto))
    const todas = { ...fotos }
    for (let i = 0; i < novas.length; i++) {
      todas[nomes[i]] = novas[i]
    }
    setFotos(todas)
    return nomes
  }

  // o que mandar para o servidor: só as fotos em uso que ainda não estão salvas
  function fotosNovas(usadas, salvas) {
    const enviar = {}
    for (const nome of usadas) {
      if (fotos[nome] && !salvas.includes(nome)) {
        enviar[nome] = fotos[nome].split(',')[1]
      }
    }
    return enviar
  }

  return { enderecoDaFoto, incluirFotos, fotosNovas }
}
