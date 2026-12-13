import React from 'react';
import { EDUCATION, EXPERIENCE, VOLUNTEERING } from '../../constants';
import {
  Award,
  BriefcaseBusiness,
  ExternalLink,
  FileText,
  Globe2,
  GraduationCap,
  Languages,
  MapPin,
  Users,
  Mic,
  Newspaper,
  Cpu,
  ChevronDown,
} from 'lucide-react';
import PageHeader from '../PageHeader';

const reviewVenues = ['AAAI','UIST','CHI','CSCW','ISMAR','VRST','UbiComp/ISWC','IUI','MM','DIS','IDC','IMX'];

// Use the emblem on the left of institutional wordmarks.
const emblems: Record<string, {color?: string; aspect: number}> = {
  uestc: {color: '#154485', aspect: 1},
  swust: {color: '#185c65', aspect: 1.02},
  suse: {aspect: 1},
  girton: {color: '#792745', aspect: 0.74},
  aaai: {color: '#2a4570', aspect: 1},
  chinavis: {color: '#25376a', aspect: 5.64},
  ismar: {aspect: 1.36},
};

function Logo({name}: {name: string}) {
  const id = name.split(/[ /]/)[0].toLowerCase();
  const emblem = emblems[id];
  const src = `imgs/cv/${id}.png`;
  return (
    <span aria-hidden="true" className="flex h-11 w-14 shrink-0 items-center justify-center">
      {emblem?.color ? (
        <span style={{
          width: Math.min(56, 44 * emblem.aspect),
          aspectRatio: emblem.aspect,
          backgroundColor: emblem.color,
          mask: `url("${src}") left center / auto 100% no-repeat`,
        }} />
      ) : (
        <img alt="" src={src} loading="lazy" decoding="async"
          className="h-11 max-w-full mix-blend-multiply"
          style={emblem
            ? {width: 44 * emblem.aspect, objectFit: 'cover', objectPosition: 'left'}
            : {width: 56, objectFit: 'contain'}} />
      )}
    </span>
  );
}

const awards = [
  'Outstanding Doctoral Dissertation Award, UESTC (University-Level, Class of 2026)',
  'Outstanding Graduate Student, UESTC (University-Level, Class of 2026)',
  'Academic Rising Star Honor of UESTC (2025)',
  'Best Paper Nomination, ACM Multimedia 2024',
  'First-Class Scholarship (2024)',
  'Second Prize, National University Student Five Minute Research Presentation (English, 2023)',
  'Second-Class Scholarship (2023, 2025; awarded twice)',
  'Freshman Scholarship (2022)',
  "Outstanding Master's Thesis (2021)",
  'Best Paper Honorable Mention Award, ICVRV 2019',
  'National Scholarship (2015-2017; awarded for two consecutive years)',
  'Sichuan Province Outstanding Graduate (2018)',
  'First-Class Scholarship (2014-2017; awarded for three consecutive years)',
];

const languages = [
  { name: 'Chinese', level: 'Proficient' },
  { name: 'English', level: 'Advanced' },
  { name: 'Korean', level: 'Intermediate' },
];

const CV: React.FC = () => (
  <div className="space-y-12">
    <PageHeader
      icon={FileText}
      eyebrow="Academic record"
      title="Curriculum Vitae"
      description="Education, professional experience, honors, academic service, and training."
      aside={
        <a
          href="pdfs/Brief.pdf?v=20260914"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-[#cfdad7] bg-white px-4 py-2 text-sm font-semibold text-[#465657] transition-colors hover:border-brand-400 hover:text-brand-800"
        >
          View PDF
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      }
    />

    <div className="cv-tree">
    <CVSection icon={GraduationCap} title="Education">
      <div className="divide-y divide-[#e5ebe9] border-y border-[#e5ebe9]">
        {EDUCATION.map((education) => (
          <article
            key={education.id}
            className="grid gap-3 py-6 md:grid-cols-[185px_minmax(0,1fr)] md:gap-8"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Logo name={education.id.split('-')[1]} />
              <div>
              <p className="font-mono text-xs font-bold text-brand-700">{education.period}</p>
              {education.location && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#7a8887]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                  {education.location}
                </p>
              )}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold leading-snug text-ink">{education.institution}</h3>
              <p className="mt-1 text-sm font-semibold text-[#465657]">{education.degree}</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {education.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2 text-sm leading-6 text-muted">
                    <span className="mt-2.5 h-1 w-1 shrink-0 bg-brand-400" aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </CVSection>

    <CVSection icon={BriefcaseBusiness} title="Professional Experience">
      <div className="divide-y divide-[#e5ebe9] border-y border-[#e5ebe9]">
        {EXPERIENCE.map((experience) => (
          <article
            key={experience.id}
            className="grid gap-3 py-6 md:grid-cols-[185px_minmax(0,1fr)] md:gap-8"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Logo name={experience.id === 'visiting-kaist' ? 'kaist' : 'thoughtworks'} />
              <p className="font-mono text-xs font-bold text-brand-700">{experience.period}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-ink">{experience.role}</h3>
                <p className="mt-1 text-sm font-semibold text-[#465657]">
                  {experience.url ? (
                    <a href={experience.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline underline-offset-4">{experience.company}</a>
                  ) : experience.company}
                </p>
                {experience.description && <p className="mt-2 text-sm leading-6 text-muted">{experience.description}</p>}
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="h-4 w-4 text-[#8a9795]" aria-hidden="true" />
                  {experience.location}
                </p>
              </div>
              {experience.tag && (
                <span className="w-fit rounded-md border border-[#d7e0de] bg-white px-2.5 py-1 text-xs font-semibold text-[#687776]">
                  {experience.tag}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </CVSection>

    <CVSection icon={Award} title="Awards & Honors">
      <ul className="grid border-y border-[#e5ebe9] sm:grid-cols-2">
        {awards.map((award, index) => (
          <li
            key={award}
            className={`flex items-center gap-3 py-4 text-sm font-medium leading-6 text-[#465657] ${
              index % 2 === 0 ? 'sm:pr-6' : 'sm:border-l sm:border-[#e5ebe9] sm:pl-6'
            } ${index < awards.length - 1 ? 'border-b border-[#e5ebe9]' : ''}`}
          >
            {award.includes('ACM Multimedia') || award.includes('ICVRV') ?
              <Logo name={award.includes('ICVRV') ? 'icvrv' : 'mm'} /> :
            <span className="flex h-11 w-14 shrink-0 items-center justify-center text-amber-600">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
            </span>}
            <span>{award}</span>
          </li>
        ))}
      </ul>
    </CVSection>

    <CVSection icon={Users} title="Academic Service">
      <div className="border-t border-line py-5">
        <h3 className="text-sm font-bold text-ink">Peer Review</h3>
        <ul className="mt-3 grid gap-x-3 gap-y-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr))]">
          {reviewVenues.map(name => (
            <li key={name} className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Logo name={name} />{name}
            </li>
          ))}
        </ul>
      </div>
      <div className="divide-y divide-[#e5ebe9] border-y border-[#e5ebe9]">
        {VOLUNTEERING.map((service) => (
          <article
            key={`${service.event}-${service.date}`}
            className="grid gap-2 py-4 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:items-center sm:gap-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Logo name={service.event.replace('ACM ', '')} />
              <time className="font-mono text-xs font-bold text-brand-700">{service.date}</time>
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">{service.event}</h3>
              <p className="mt-1 text-sm text-muted">{service.role}</p>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-[#7a8887]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {service.location}
            </p>
          </article>
        ))}
      </div>
    </CVSection>

    <CVSection icon={Mic} title="Invited Talks">
      <article className="border-y border-line py-5">
        <p className="font-mono text-xs font-bold text-brand-700">03/2025</p>
        <h3 className="mt-2 text-lg font-bold text-ink">Enhancing XR Interactions: Comfort, Emotion, and Safety</h3>
        <p className="mt-2 text-sm text-muted">Lunch Seminar, WIT Lab, KAIST</p>
      </article>
    </CVSection>

    <CVSection icon={Newspaper} title="Selected Press Coverage">
      <article className="border-y border-line py-5">
        <p className="font-mono text-xs font-bold text-brand-700">11/2025</p>
        <a href="https://mp.weixin.qq.com/s/uvNcBX9Ou_LuxPm8EfBM0Q" target="_blank" rel="noopener noreferrer" className="mt-2 block text-sm font-semibold leading-6 text-brand-700 underline underline-offset-4">
          UESTC Takes Me to See the World: Exploring the Future of Human-AI Symbiosis at the Intersection of AR and AI
        </a>
      </article>
    </CVSection>

    <CVSection icon={Cpu} title="Hardware Experience">
      <div className="border-y border-line py-5">
        <p className="text-sm leading-7 text-muted">HoloLens 2, XREAL Air 2 Ultra, XREAL 1S, Beam Pro, Eye, Shimmer3R GSR+, BrainCo OxyZen, OpenBCI Ganglion</p>
        <a href="#hardware" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">Research Hardware <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
      </div>
    </CVSection>

    <CVSection icon={Languages} title="Languages & Training">
      <div className="grid border-y border-[#e5ebe9] md:grid-cols-2 md:divide-x md:divide-[#e5ebe9]">
        <div className="py-6 md:pr-8">
          <h3 className="text-sm font-bold uppercase text-[#7a8887]">Languages</h3>
          <dl className="mt-4 divide-y divide-[#edf1f0]">
            {languages.map((language) => (
              <div key={language.name} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-sm font-semibold text-ink">{language.name}</dt>
                <dd className="text-sm text-muted">{language.level}</dd>
              </div>
            ))}
          </dl>
        </div>

        <article className="border-t border-[#e5ebe9] py-6 md:border-t-0 md:pl-8">
          <div className="flex items-center gap-2 text-sm font-bold uppercase text-[#7a8887]">
            <Globe2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Additional Training
          </div>
          <div className="mt-4"><Logo name="girton" /></div>
          <p className="mt-4 text-sm font-semibold text-brand-700">Machine Learning Winter Programme</p>
          <h3 className="mt-1 text-lg font-bold text-ink">Girton College, Cambridge</h3>
          <p className="mt-1 font-mono text-xs text-[#7a8887]">Jan 2023 - Feb 2023</p>
          <p className="mt-3 text-sm leading-6 text-muted">
            Participated in the online Machine Learning Winter Programme organised by Girton College, Cambridge.
          </p>
        </article>
      </div>
    </CVSection>
    </div>
  </div>
);

interface CVSectionProps {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}

const CVSection: React.FC<CVSectionProps> = ({ icon: Icon, title, children }) => (
  <details className="branch" open>
    <summary>
      <span className="node"><Icon size={20} /></span>
      <h2 className="display">{title}</h2>
      <ChevronDown className="fold" size={20} />
    </summary>
    <div className="leaves">{children}</div>
  </details>
);

export default CV;
