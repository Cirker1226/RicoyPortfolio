import { urlIcone } from './icones.js'

// logo da tecnologia, nas opções do formulário
export default function Icone({ icone }) {
  return <img src={urlIcone(icone)} alt="" width="26" height="26" loading="lazy" />
}
