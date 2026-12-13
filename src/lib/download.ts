/** Abre o compartilhamento do aparelho; sem ele, baixa o arquivo. */
export function download(name: string, text: string, type: string) {
  const blob = new Blob([text], { type })
  try {
    const file = new File([blob], name, { type })
    if (navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file], title: name }).catch(() => {})
      return
    }
  } catch {
    // Sem suporte a compartilhar arquivos: segue para o download.
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  document.body.appendChild(link)
  link.click()
  setTimeout(() => {
    URL.revokeObjectURL(link.href)
    link.remove()
  }, 1500)
}
