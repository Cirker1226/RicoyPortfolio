import { useState, useEffect, useRef } from 'react'

// conta quantos cards cabem por linha na tela
export default function useColunas(inicial) {
  const [colunas, setColunas] = useState(inicial)
  const grade = useRef(null)

  useEffect(() => {
    const observador = new ResizeObserver(() => {
      const larguras = getComputedStyle(grade.current).gridTemplateColumns
      setColunas(larguras.split(' ').length)
    })
    observador.observe(grade.current)
    return () => observador.disconnect()
  }, [])

  return [colunas, grade]
}
