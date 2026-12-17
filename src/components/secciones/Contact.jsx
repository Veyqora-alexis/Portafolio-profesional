import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile } from '../../data'
import { FaGithub, FaInstagram, FaFacebook, FaWhatsapp, FaEnvelope, FaPhone, ArrowUR, Spark } from '../ui/icons'

import Reveal from '../ui/Reveal'

const ease = [0.19, 1, 0.22, 1]
const Plane = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>

const WORDS = ['Encendámosla.', 'Construyámosla.', 'Hablemos.', 'Empecemos.']
const TOPICS = ['Web completa', 'API REST', 'Análisis de datos', 'Freelance', 'Trabajo full-time', 'Otro']
const SOCIAL = [
  { Ic: FaGithub, k: 'GitHub', v: '@Veyqora-alexis', href: profile.github, c: '#F4F4F2' },
  { Ic: FaInstagram, k: 'Instagram', v: '@alexis_borjas_11', href: profile.instagram, c: '#E4405F', ig: true },
  { Ic: FaFacebook, k: 'Facebook', v: 'Perfil', href: profile.facebook, c: '#1877F2' },
  { Ic: FaWhatsapp, k: 'WhatsApp', v: profile.phone, href: profile.whatsapp, c: '#25D366' },
]

const fmt = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'America/Lima' })
function useLima() {
  const [t, setT] = useState(() => fmt.format(new Date()))
  useEffect(() => { const id = setInterval(() => setT(fmt.format(new Date())), 1000); return () => clearInterval(id) }, [])
  return t
}

function Rotator() {
  const [i, setI] = useState(0)
  useEffect(() => { const id = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2800); return () => clearInterval(id) }, [])
  return (
    <span className="rot">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.em key={i} initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '-100%' }} transition={{ duration: 0.9, ease }}>
          {WORDS[i]}
        </motion.em>
      </AnimatePresence>
    </span>
  )
}

export default function Contact() {
  const time = useLima()
  const hour = Number(time.slice(0, 2))
  const online = hour >= 8 && hour < 23
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState('idle')
  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const required = [form.name, /\S+@\S+\.\S+/.test(form.email) ? form.email : '', form.message]
  const filled = required.filter(Boolean).length + (form.subject ? 1 : 0)
  const ready = required.every(Boolean)

  // Formspree — los mensajes llegan al Gmail
  const submit = async (e) => {
    e.preventDefault()
    if (!ready) return
    setStatus('sending')
    try {
      const res = await fetch('https://formspree.io/f/xeenwnwq', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(form),
      })
      if (res.ok) { setStatus('sent'); setTimeout(() => { setStatus('idle'); setForm({ name: '', email: '', subject: '', message: '' }) }, 5000) }
      else { setStatus('error'); setTimeout(() => setStatus('idle'), 4000) }
    } catch { setStatus('error'); setTimeout(() => setStatus('idle'), 4000) }
  }

  return (
    <section id="contacto" className="ct" data-tone="dark">
      <div className="ct__glow" aria-hidden="true" />
      <div className="ct__head">
        <p className="kick">(Contacto) — 07</p>
        <span className="ct__live"><i className={online ? 'on' : ''} />Respondo en &lt; 24 h</span>
      </div>
      <h2 className="ct__t">
        <Reveal as="span" className="ct__l">¿Tienes una idea?</Reveal>
        <Rotator />
      </h2>

      <div className="ct__grid">
        <div className="ct__side">
          <div className="mail">
            <a href={`mailto:${profile.email}`} className="mail__a"><FaEnvelope style={{ color: '#EA4335' }} /><span>{profile.email}</span></a>
            <vs-copy-confirm-button value={profile.email} label="Copiar" copied-label="Copiado" size="md" color="#efe7da" tone="success" />
          </div>

          <div className="now">
            <div className="now__head"><span className="lbl">Ahora en Lima</span><span className={`now__dot${online ? ' on' : ''}`} /></div>
            <div className="now__clock" aria-label={`Hora local ${time}`}>
              {time.split('').map((ch, i) => (
                <span key={i} className={ch === ':' ? 'sep' : 'dig'}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={ch + i} initial={{ y: '-100%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={{ y: '100%', opacity: 0 }} transition={{ duration: 0.35, ease }}>{ch}</motion.span>
                  </AnimatePresence>
                </span>
              ))}
            </div>
            <p className="now__note">{online ? 'Estoy conectado — es buen momento para escribir.' : 'Estoy desconectado — te respondo apenas amanezca.'}</p>
            <dl className="now__dl">
              <div><dt>Teléfono</dt><dd><a href={`tel:${profile.phone.replace(/\s/g, '')}`}><FaPhone style={{ color: '#34B7F1' }} /> {profile.phone}</a></dd></div>
              <div><dt>Modalidad</dt><dd>Freelance · Remoto</dd></div>
              <div><dt>Jornada</dt><dd>Full · Part-time</dd></div>
            </dl>
          </div>

          <div className="social">
            {SOCIAL.map(({ Ic, k, v, href, c, ig }, i) => (
              <motion.a key={k} href={href} target="_blank" rel="noopener noreferrer" className={`social__row${ig ? ' is-ig' : ''}`} style={{ '--brand': c }}
                initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: false }} transition={{ duration: 0.8, ease, delay: i * 0.08 }}>
                <span className="social__ic"><Ic /></span>
                <span className="social__tx"><b>{k}</b><small>{v}</small></span>
                <span className="social__go"><ArrowUR /></span>
              </motion.a>
            ))}
          </div>
        </div>

        <div className="formc">
          <div className="formc__head">
            <h3>Escríbeme</h3>
            <span className="lbl">{filled}/4 campos</span>
          </div>
          <div className="prog"><motion.i animate={{ scaleX: filled / 4 }} transition={{ duration: 0.6, ease }} /></div>
          <AnimatePresence mode="wait">
            {status === 'sent' ? (
              <motion.div key="ok" className="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <motion.span className="done__plane" initial={{ x: -120, y: 60, rotate: -20, opacity: 0 }} animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}><Plane /></motion.span>
                <b>¡Mensaje enviado!</b><p>Gracias por escribirme. Te responderé en menos de 24 horas.</p>
              </motion.div>
            ) : status === 'error' ? (
              <motion.div key="err" className="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <b style={{ color: 'var(--ember-t)' }}>Error al enviar</b><p>Algo salió mal. Escríbeme directamente a {profile.email}.</p>
              </motion.div>
            ) : (
              <motion.form key="f" className="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="topics" role="group" aria-label="Tema">
                  <span className="lbl">¿Sobre qué?</span>
                  {TOPICS.map((t) => (
                    <button type="button" key={t} aria-pressed={form.subject === t} onClick={() => setForm((f) => ({ ...f, subject: f.subject === t ? '' : t }))}>{t}</button>
                  ))}
                </div>
                <div className="form__row">
                  <label className="field"><span>Nombre *</span><input name="name" value={form.name} onChange={change} placeholder="Tu nombre" required autoComplete="name" /></label>
                  <label className="field"><span>Email *</span><input type="email" name="email" value={form.email} onChange={change} placeholder="tu@email.com" required autoComplete="email" /></label>
                </div>
                <label className="field"><span>Asunto</span><input name="subject" value={form.subject} onChange={change} placeholder="Elige un tema o escribe el tuyo" /></label>
                <label className="field"><span>Mensaje * <em className="count">{form.message.length}/600</em></span><textarea name="message" rows={4} maxLength={600} value={form.message} onChange={change} placeholder="Cuéntame sobre tu proyecto…" required /></label>
                <div className="form__send">
                  <span className="note">{status === 'sending' ? 'Enviando…' : ready ? 'Todo listo. Llega directo a mi bandeja.' : 'Completa nombre, email y mensaje.'}</span>
                  <motion.button type="submit" className={`send${ready ? ' is-ready' : ''}`} disabled={!ready || status === 'sending'} whileTap={{ scale: 0.96 }}>
                    <span className="send__fill" />
                    <span className="send__lbl">{status === 'sending' ? 'Enviando' : 'Enviar mensaje'}</span>
                    <span className="send__ic"><Plane /></span>
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div>{[0, 1].map((k) => <span key={k}>{['Disponible', 'Freelance', 'Remoto', 'Full-time', 'Part-time'].map((w) => <span key={w}>{w}<Spark size={18} /></span>)}</span>)}</div>
      </div>
    </section>
  )
}
