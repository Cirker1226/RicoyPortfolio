const DEVICON = 'https://cdn.jsdelivr.net/npm/devicon@2.16.0'

export function urlIcone(icone) {
  const pasta = icone.split('-')[0]
  return `${DEVICON}/icons/${pasta}/${icone}.svg`
}

export async function buscarIcones() {
  const resposta = await fetch(`${DEVICON}/devicon.json`)
  if (!resposta.ok) {
    throw new Error('Devicon fora do ar')
  }
  const icones = []
  for (const item of await resposta.json()) {
    const versoes = item.versions.svg
    const versao = ['plain', 'original', 'line'].find((v) => versoes.includes(v)) ?? versoes[0]
    if (versao && !item.name.includes('-')) {
      icones.push({ icone: `${item.name}-${versao}`, nome: item.name, busca: [item.name, ...item.altnames] })
    }
  }
  return icones
}

function simplificar(texto) {
  return texto.toLowerCase().replaceAll('+', 'plus').replaceAll('#', 'sharp').replace(/[^a-z0-9]/g, '')
}

export function procurar(icones, texto) {
  const alvo = simplificar(texto)
  if (alvo === '') {
    return []
  }
  const iguais = []
  const comecam = []
  const contem = []
  for (const item of icones) {
    const nomes = item.busca.map(simplificar)
    if (nomes.includes(alvo)) {
      iguais.push(item)
    } else if (nomes.some((n) => n.startsWith(alvo))) {
      comecam.push(item)
    } else if (nomes.some((n) => n.includes(alvo))) {
      contem.push(item)
    }
  }
  return [...iguais, ...comecam, ...contem].slice(0, 12)
}
