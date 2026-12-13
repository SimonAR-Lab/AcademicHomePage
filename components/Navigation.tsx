import React from 'react';
import { BookOpen, Glasses, FileText, Images, Sparkles, User, House } from 'lucide-react';
import { Section } from '../types';

export const stations = [
  { id: Section.ABOUT, label: 'About', icon: User },
  { id: Section.PUBLICATIONS, label: 'Publications', icon: BookOpen },
  { id: Section.CV, label: 'CV', icon: FileText },
  { id: Section.HARDWARE, label: 'Hardware', icon: Glasses },
  { id: Section.GALLERY, label: 'Gallery', icon: Images },
  { id: Section.RECOMMENDATIONS, label: 'Recommendations', icon: Sparkles },
];

export default function Navigation({active}: {active: Section | null}) {
  return <nav className="dock" aria-label="Primary navigation">
    <a href="#studio" title="Studio" aria-current={!active ? 'page' : undefined}><House size={20}/><span>Studio</span></a>
    {stations.map(({id, label, icon: Icon}) =>
      <a key={id} href={'#'+id} title={label} aria-current={active===id?'page':undefined}>
        <Icon size={19}/><span>{label}</span>
      </a>
    )}
  </nav>;
}
