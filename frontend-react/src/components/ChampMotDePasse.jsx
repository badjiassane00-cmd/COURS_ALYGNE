import { useState } from 'react'

export default function ChampMotDePasse({ id, value, onChange, autoComplete, ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="password-input">
      <input
        {...props}
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
      />
      <button
        className="password-visibility"
        type="button"
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        aria-pressed={visible}
        title={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 3 18 18" />
            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.1 9.5 7-.4 1.1-1.2 2.2-2.2 3.2M6.2 6.2C4.2 7.5 2.9 9.5 2.5 12c1 2.9 4.5 7 9.5 7 1 0 2-.2 2.9-.5" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7Z" />
            <circle cx="12" cy="12" r="2.7" />
          </svg>
        )}
      </button>
    </div>
  )
}
