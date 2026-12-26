import { useState, useEffect } from 'react'
import { chamarServidor } from '../utils/servidor.js'
import { irParaLogin, lembrarLogin } from '../utils/rotas.js'

const SEM_AVISO = { tipo: '', texto: '' }

export default function useEditor(tipo, vazio = []) {
  const [salvos, setSalvos] = useState(null)
  const [lista, setLista] = useState(vazio)
  const [versao, setVersao] = useState('')
  const [local, setLocal] = useState(false)
  const [aviso, setAviso] = useState(SEM_AVISO)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    chamarServidor(tipo)
      .then((dados) => {
        setSalvos(dados.lista)
        setLista(dados.lista)
        setVersao(dados.versao)
        setLocal(dados.local)
        lembrarLogin()
      })
      .catch((erro) => {
        if (erro.semLogin) {
          irParaLogin()
          return
        }
        setAviso({ tipo: 'erro', texto: `Não consegui carregar. ${erro.message}` })
      })
  }, [tipo])

  const mudou = salvos !== null && JSON.stringify(lista) !== JSON.stringify(salvos)

  useEffect(() => {
    if (!mudou) {
      return
    }
    function avisar(evento) {
      evento.preventDefault()
    }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [mudou])

  function mudar(nova) {
    setLista(nova)
    setAviso(SEM_AVISO)
  }

  async function salvar(extras) {
    setSalvando(true)
    setAviso(SEM_AVISO)
    try {
      const dados = await chamarServidor(tipo, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lista, versao, ...extras }),
      })
      setSalvos(dados.lista)
      setLista(dados.lista)
      setVersao(dados.versao)
      setAviso({ tipo: 'certo', texto: local ? 'Salvo ✓' : 'Publicado ✓ O site se atualiza em alguns minutos.' })
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: `Não deu certo: ${erro.message}`, semLogin: erro.semLogin })
    }
    setSalvando(false)
  }

  async function sair() {
    try {
      await chamarServidor('sair', { method: 'POST' })
      irParaLogin()
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: `Não consegui sair: ${erro.message}` })
    }
  }

  return { salvos, lista, local, aviso, salvando, mudou, mudar, salvar, sair }
}
