import { criarEditor } from '../servidor/editorOnline.js'

// as duas chaves ficam só nas configurações da Vercel, nunca no código
const editor = criarEditor({
  clientId: process.env.GITHUB_CLIENT_ID,
  segredo: process.env.GITHUB_CLIENT_SECRET,
})

export default {
  fetch: editor,
}
