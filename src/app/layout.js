import './globals.css'
export const metadata = { title: 'Knowledge Base', description: 'Your AI-powered second brain' }
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>
}
