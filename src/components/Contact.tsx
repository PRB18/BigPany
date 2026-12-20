import { useState } from 'react'
import { ArrowUpRight, Copy, Check } from 'lucide-react'
import './Contact.css'

const email = 'bigpanypvtltd@gmail.com'

export default function Contact(){
  const [message,setMessage]=useState('')
  async function copy(){
    try {
      await navigator.clipboard.writeText(email)
      setMessage('Email copied')
    } catch {
      setMessage('Select the address to copy it manually.')
    }
  }
  return <section id="contact" aria-labelledby="contact-heading" className="contact">
    <h2 id="contact-heading">Get in <em>touch.</em></h2>
    <div>
      <a href={'mailto:'+email}>{email}<ArrowUpRight aria-hidden="true"/></a>
      <button type="button" onClick={copy}>
        {message==='Email copied'?<Check size={16}/>:<Copy size={16}/>}Copy email
      </button>
      <p role="status">{message}</p>
    </div>
  </section>
}
