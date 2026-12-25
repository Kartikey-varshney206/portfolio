import { useRef, useState } from 'react';
import { usePortfolioMedia } from './usePortfolioMedia';
import './document-links.css';

export default function DocumentLinks({ placement }: { placement: 'start' | 'end' }) {
  const { documents } = usePortfolioMedia();
  const dialog = useRef<HTMLDialogElement>(null);
  const [missing, setMissing] = useState('Résumé');
  return <>
    <nav className="document-links" aria-label={`Résumé and CV at the ${placement} of the portfolio`}>
      {(['resume', 'cv'] as const).map(kind => {
        const label = kind === 'resume' ? 'Résumé' : 'CV';
        const paths = documents[kind];
        return <span className="document-link-group" key={kind}>
          {paths.length ? <a href={`${import.meta.env.BASE_URL}${paths[0]}`} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>
            : <button type="button" onClick={() => { setMissing(label); dialog.current?.showModal(); }}>{label} <span aria-hidden="true">↗</span><span className="document-pending">not added yet</span></button>}
          {paths.length > 1 && <details className="document-more"><summary aria-label={`More ${label} files`}>+{paths.length - 1}</summary><div>{paths.slice(1).map((file, index) => <a key={file} href={`${import.meta.env.BASE_URL}${file}`} target="_blank" rel="noopener noreferrer">{label} {index + 2} ↗</a>)}</div></details>}
        </span>;
      })}
    </nav>
    <dialog className="document-dialog" ref={dialog} aria-labelledby={`document-title-${placement}`} onClick={event => { if (event.target === dialog.current) { const r = dialog.current.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.current.close(); } }}>
      <button className="document-close" type="button" onClick={() => dialog.current?.close()}>Close ×</button>
      <p className="document-kicker">DOCUMENTS / COMING SOON</p>
      <h2 id={`document-title-${placement}`}>{missing} not added yet.</h2>
      <p>The document link is ready. A file will appear here once Kartikey adds it.</p>
    </dialog>
  </>;
}
