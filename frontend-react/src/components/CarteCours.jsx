import { Link } from 'react-router-dom'

export default function CarteCours({ cours }) {
  const imageInvalide = (event) => {
    event.currentTarget.parentElement.classList.remove('has-image')
    event.currentTarget.remove()
  }

  return (
    <Link className="cc" to={`/cours/${cours.id}`} aria-label={`Découvrir le cours ${cours.titre}`}>
      <div className={`cover ${cours.k}${cours.img_url ? ' has-image' : ''}`}>
        {cours.img_url && <img className="course-image" src={cours.img_url} alt="" loading="lazy" decoding="async" onError={imageInvalide} />}
        <span className="cover-initial">{cours.lettre}</span>
        <span className="chip" style={{ zIndex: 1 }}>{cours.categorie}</span>
      </div>
      <div className="body">
        <h3>{cours.titre}</h3>
        <div className="who"><span className="av" aria-hidden="true">{cours.formateur[0]}</span><span>{cours.formateur}</span></div>
        <div className="meta">
          <span className="price">Inscription gratuite</span>
          <span className="sm muted">{cours.nombreLecons ? `${cours.nombreLecons} leçons` : 'Programme'}</span>
        </div>
      </div>
    </Link>
  )
}
