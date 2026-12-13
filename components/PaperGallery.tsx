import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Cpu, FileText, X } from 'lucide-react';
import type { Publication } from '../types';

interface Props {
  papers: Publication[];
  featured?: boolean;
  onHardwareSelect?: (id: string) => void;
}


function tilt(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - .5;
  const y = (event.clientY - box.top) / box.height - .5;
  card.style.transform = `perspective(900px) rotateX(${-y*7}deg) rotateY(${x*7}deg) translateY(-4px)`;
}

export default function PaperGallery({papers, featured, onHardwareSelect}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const paper = papers[index] ?? papers[0];
  const step = (by: number) => setIndex(i => (i + by + papers.length) % papers.length);

  return <>
    <div className={featured ? 'papers featured' : 'papers'}>
      {(featured ? papers.slice(0, 3) : papers).map((p, i) => {
        const venue = p.venue.match(/\(([^)]+)\)$/)?.[1] || p.venue;
        return <article key={p.id} className="paper" onPointerMove={tilt}
          onPointerLeave={e => e.currentTarget.style.transform = ''}>
          <button className="paper-open" onClick={() => {setIndex(i); dialog.current?.showModal()}}>
            <span className="artwork">
              {p.image ? <img src={p.image} alt={p.title+' research figure'} loading="lazy" /> :
                <span className="type-cover display"><FileText size={32}/>{p.tags?.[0]}</span>}
              <span className="venue">{venue} {p.year}{p.type === 'poster' && ' · Poster'}</span>
              {p.highlight && <img className="medal" src="imgs/icon/medal.png" alt={p.awards} title={p.awards} />}
            </span>
            <span className="paper-title">{p.title}<ArrowUpRight size={19}/></span>
          </button>
          {!featured && <div className="paper-meta">
            <p>{p.authors.split(', ').map((name,n) =>
              <React.Fragment key={name}>{n > 0 && ', '}{name === 'Yunqiang Pei' ? <strong>{name}</strong> : name}</React.Fragment>)}</p>
            <p className="text-brand-700">{p.venue}</p>
          </div>}
          <div className="paper-tags">
            {p.tags?.map(tag => <span key={tag}>{tag}</span>)}
          </div>
          {!featured && <div className="paper-links">
            {p.hardware?.map(device => <button key={device.id} onClick={() => onHardwareSelect?.(device.id)}><Cpu size={14}/>{device.name}</button>)}
            <a href={p.pdf} target="_blank" rel="noreferrer">Open paper <ArrowUpRight size={14}/></a>
          </div>}
        </article>
      })}
    </div>
    {paper && <dialog ref={dialog} className="paper-dialog" aria-label="Publication details"
      onClick={e => {if (e.target === dialog.current) dialog.current.close()}}
      onKeyDown={e => {
        if(e.key === 'ArrowLeft') step(-1);
        if(e.key === 'ArrowRight') step(1);
      }}>
      <div className="detail">
        <div className="flex items-center justify-between">
          <strong className="text-brand-700">{paper.year} · {paper.type === 'poster' ? 'VRW Poster' : paper.type === 'journal' ? 'Journal' : 'Conference'}</strong>
          <div className="arrows">
            {papers.length > 1 && <>
              <button title="Previous paper" onClick={() => step(-1)}><ArrowLeft size={18}/></button>
              <button title="Next paper" onClick={() => step(1)}><ArrowRight size={18}/></button>
            </>}
            <button title="Close" onClick={() => dialog.current?.close()}><X size={18}/></button>
          </div>
        </div>
        <div key={paper.id} className="page-enter space-y-4">
          {paper.image && <a href={paper.image} target="_blank" rel="noreferrer"><img className="figure" src={paper.image} alt={paper.title + ' research figure'} /></a>}
          <h2 className="text-2xl font-bold">{paper.title}</h2>
          <p>{paper.authors}</p>
          <p className="text-brand-700">{paper.venue}</p>
          {paper.awards && <strong>{paper.awards}</strong>}
          <div className="paper-links">
            {paper.hardware?.map(d => <button key={d.id} onClick={() => {
              dialog.current?.close();
              onHardwareSelect?.(d.id);
            }}><Cpu size={16}/>{d.name}</button>)}
            <a href={paper.pdf} target="_blank" rel="noreferrer">Open paper <ArrowUpRight size={16}/></a>
          </div>
        </div>
      </div>
    </dialog>}
  </>;
}
