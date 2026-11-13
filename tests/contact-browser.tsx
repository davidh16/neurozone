import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { ContactForm } from '../src/ContactForm'
import '../src/styles.css'

function ContactQA() {
  const [width, setWidth] = useState(760)
  const [mode, setMode] = useState('real')
  return <main style={{ padding: 24 }}>
    <h1>Local contact-form QA</h1>
    <p>Synthetic messages only. This fixture is excluded from the public build.</p>
    <p><button onClick={() => setWidth(390)}>390px</button>{' '}
      <button onClick={() => setWidth(760)}>Desktop</button>{' '}
      <label>Delivery <select value={mode} onChange={async event => {
        const value = event.target.value
        const response = await fetch('/__qa/mode', { method: 'POST', body: value })
        if (response.ok) setMode(value)
      }}><option value="real">Real delivery</option><option value="provider-failure">Provider failure</option><option value="disabled">Disabled server</option></select></label></p>
    <div style={{ width, maxWidth: '100%' }}><ContactForm preview={false} placeholder={false} /></div>
  </main>
}
createRoot(document.getElementById('root')!).render(<ContactQA />)
