import { useState } from 'react'

// Buton cu confirmare în doi pași (fără confirm() din browser, care nu merge peste tot)
export default function ConfirmButton({ children, confirmText = 'Sigur? Apasă din nou', onConfirm, className = 'danger', type = 'button' }) {
  const [armed, setArmed] = useState(false)
  return (
    <button
      type={type}
      className={className}
      onClick={() => {
        if (armed) onConfirm()
        else {
          setArmed(true)
          setTimeout(() => setArmed(false), 3000)
        }
      }}
    >
      {armed ? confirmText : children}
    </button>
  )
}
