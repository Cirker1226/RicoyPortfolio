import { urlIcone } from '../utils/icones.js'

export default function Icone({ icone }) {
  return <img src={urlIcone(icone)} alt="" width="26" height="26" loading="lazy" />
}
