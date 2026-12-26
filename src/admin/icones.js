// Ícones do Devicon (https://devicon.dev), os mesmos da Sala de Troféus
const DEVICON = 'https://cdn.jsdelivr.net/npm/devicon@2.16.0'

// 'java-plain' vira https://.../icons/java/java-plain.svg
export function urlIcone(icone) {
  const pasta = icone.split('-')[0]
  return `${DEVICON}/icons/${pasta}/${icone}.svg`
}

// baixa a lista de ícones que existem
export async function buscarIcones() {
  const resposta = await fetch(`${DEVICON}/devicon.json`)
  if (!resposta.ok) {
    throw new Error('Devicon fora do ar')
  }
  const icones = []
  for (const item of await resposta.json()) {
    const versoes = item.versions.svg
    // o "plain" fica melhor gravado na taça; se não tiver, usa o que existir
    const versao = ['plain', 'original', 'line'].find((v) => versoes.includes(v)) ?? versoes[0]
    // nomes com hífen não funcionam no endereço do ícone
    if (versao && !item.name.includes('-')) {
      icones.push({ icone: `${item.name}-${versao}`, nome: item.name, busca: [item.name, ...item.altnames] })
    }
  }
  return icones
}

// 'Next.js' e 'nextjs' precisam dar no mesmo
function simplificar(texto) {
  return texto.toLowerCase().replaceAll('+', 'plus').replaceAll('#', 'sharp').replace(/[^a-z0-9]/g, '')
}

// os ícones mais parecidos com o que foi digitado: iguais, depois os que começam igual, depois o resto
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
