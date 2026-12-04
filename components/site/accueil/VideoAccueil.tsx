'use client';

import { useRef, useState } from 'react';
import { trackFilm } from '@/lib/analytics';

/**
 * Premier écran : on arrive sur la photo ; le film ne démarre que si le visiteur le demande, par le bouton posé sur la
 * photo ou celui du dessous. Chaque langue a son film (`film`). Il démarre avec sa musique, qu'un bouton coupe ou remet. Si le navigateur refuse la lecture
 * avec le son, le film démarre sans son. À la fin ou à l'arrêt, la photo revient (`load()` réaffiche l'affiche).
 */
type Textes = { film: string; aria: string; legende: string; lire: string; arreter: string; couperSon: string; activerSon: string };

export function VideoAccueil({ film, aria, legende, lire, arreter, couperSon, activerSon }: Textes) {
  const ref = useRef<HTMLVideoElement>(null);
  const [enLecture, setEnLecture] = useState(false);
  const [indisponible, setIndisponible] = useState(false);
  const [son, setSon] = useState(true);
  /** Jalons déjà comptés pour la lecture en cours (0 = lancement). */
  const jalons = useRef(new Set<number>());
  const compter = (jalon: number) => {
    if (jalons.current.has(jalon)) return;
    jalons.current.add(jalon);
    if (jalon === 0) trackFilm('lecture'); else trackFilm('progression', jalon);
  };

  const lecture = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !son;
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (v.muted) return setEnLecture(false);
        v.muted = true;
        setSon(false);
        v.play().catch(() => setEnLecture(false));
      });
    }
  };
  const basculerSon = () => {
    const v = ref.current;
    if (v) v.muted = son;
    setSon(!son);
    trackFilm('son', son ? 'coupe' : 'remis');
  };
  const arret = () => {
    const v = ref.current;
    if (!v) return;
    v.pause();
    v.load();
    jalons.current.clear();
    setEnLecture(false);
  };

  return (
    <div>
      <div className="hero-photo">
        <video
          ref={ref}
          playsInline
          preload="none"
          poster="/site/accueil-concierge.jpg"
          aria-label={aria}
          onPlaying={() => { setEnLecture(true); compter(0); }}
          onTimeUpdate={(e) => {
            const { currentTime, duration } = e.currentTarget;
            for (const j of [25, 50, 75]) if (duration && currentTime / duration >= j / 100) compter(j);
          }}
          onPause={() => setEnLecture(false)}
          onEnded={() => { trackFilm('fin'); arret(); }}
          onError={() => setIndisponible(true)}
        >
          <source src={film} type="video/mp4" />
        </video>
        {enLecture || indisponible ? null : (
          <button type="button" className="vplay" onClick={lecture} aria-label={lire}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
          </button>
        )}
      </div>
      <div className="vrow">
        <p className="vcap">{legende}</p>
        {indisponible ? null : (
          <div className="vactions">
            <button type="button" className="vbtn" onClick={basculerSon}>
              {son ? couperSon : activerSon}
            </button>
            <button type="button" className="vbtn" onClick={() => (enLecture ? arret() : lecture())}>
              {enLecture ? arreter : lire}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
