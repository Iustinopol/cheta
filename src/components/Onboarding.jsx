import { useState } from 'react'

const STEPS = (isHost, host) => [
  {
    emo: '🛒',
    title: 'Alegi ce vrei',
    text: 'Apasă „+” la băuturile și mâncarea care îți plac. Vezi în timp real ce au ales și ceilalți.',
  },
  {
    emo: '✋',
    title: 'Vă puneți de acord',
    text: isHost
      ? 'Tu ajustezi cantitățile, iar fiecare confirmă lista. Baxurile și împărțirea banilor le calculează aplicația.'
      : `${host} face lista finală, iar tu apeși „Sunt de acord”. Fiecare plătește doar ce a ales.`,
  },
  {
    emo: '💸',
    title: isHost ? 'Primești banii' : 'Trimiți banii',
    text: isHost
      ? 'Pune-ți IBAN-ul în tab-ul Host. Prietenii îți trimit partea lor, iar tu confirmi cu un click.'
      : `Copiezi IBAN-ul lui ${host} și suma exactă, faci transferul și apeși „Am trimis”. Gata!`,
  },
]

export default function Onboarding({ room, isHost, onClose }) {
  const [i, setI] = useState(0)
  const steps = STEPS(isHost, room.hostName)
  const s = steps[i]
  const last = i === steps.length - 1
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal card stack onb" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Cum funcționează">
        <p className="muted small">
          Bun venit la <b className="gold">{room.name}</b>
        </p>
        <div className="big-emo">{s.emo}</div>
        <h2>
          {i + 1}. {s.title}
        </h2>
        <p className="muted">{s.text}</p>
        <div className="dots">
          {steps.map((_, k) => (
            <i key={k} className={k === i ? 'on' : ''} />
          ))}
        </div>
        <button className="primary big" style={{ width: '100%' }} onClick={() => (last ? onClose() : setI(i + 1))}>
          {last ? 'Hai să începem 🎉' : 'Mai departe'}
        </button>
        {!last && (
          <button className="link" onClick={onClose}>
            Sari peste
          </button>
        )}
      </div>
    </div>
  )
}
