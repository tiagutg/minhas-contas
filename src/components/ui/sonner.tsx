import { Toaster as Sonner, type ToasterProps } from 'sonner'

/** Avisos com as cores invertidas em relação ao tema, como no app antigo. */
const Toaster = (props: ToasterProps) => (
  <Sonner
    position="bottom-center"
    style={
      {
        '--normal-bg': 'var(--foreground)',
        '--normal-text': 'var(--background)',
        '--normal-border': 'var(--foreground)',
        '--border-radius': '14px',
      } as React.CSSProperties
    }
    {...props}
  />
)

export { Toaster }
