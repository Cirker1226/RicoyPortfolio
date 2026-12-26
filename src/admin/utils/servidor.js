export async function chamarServidor(acao, opcoes) {
  const resposta = await fetch(`/api/editor?acao=${acao}`, opcoes)
  let dados
  try {
    dados = await resposta.json()
  } catch {
    throw new Error('O servidor não respondeu como esperado. Tente de novo.')
  }
  if (!resposta.ok) {
    const erro = new Error(dados.erro)
    erro.semLogin = resposta.status === 401
    throw erro
  }
  return dados
}
