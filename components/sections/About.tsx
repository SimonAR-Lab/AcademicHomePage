import React, { useState } from 'react';
import { NEWS, PUBLICATIONS, RESEARCH_INTERESTS } from '../../constants';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CodeXml,
  ContactRound,
  GraduationCap,
  Mail,
  MapPin,
  ScanEye,
  Sparkles,
} from 'lucide-react';


import PaperGallery from '../PaperGallery';

const CONGRATS_ICON = 'imgs/icon/congrats.png';

const shouldShowCongratsIcon = (title: string) => (
  title.includes('Defense Completed') ||
  title.includes('Earned My Ph.D.') ||
  title.includes('Dissertation Award') ||
  title.includes('Featured') ||
  title.includes('Honor') ||
  title.includes('Paper Accepted') ||
  title.includes('Best Paper')
);

const profileLinks = [
  {
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?user=XzZSbxAAAAAJ&hl=en&authuser=1',
    icon: GraduationCap,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/simon1059770342',
    icon: CodeXml,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/yunqiang-pei-198b16334/',
    icon: ContactRound,
  },
];

const About = ({onHardwareSelect}: {onHardwareSelect: (id: string) => void}) => {
  const [showContact, setShowContact] = useState(false);
  const [offset, setOffset] = useState(0);
  const papers = PUBLICATIONS.filter(p => p.image);
  const rotate = (delta: number) => setOffset(index => (index + delta + papers.length) % papers.length);

  return (
    <>
      <section className="spatial-hero">
        <div className="wrap hero-inner">
          <header className="bio">
            <div className="identity">
              <img src="imgs/profilephoto260616.avif" alt="Yunqiang Pei" fetchPriority="high" />
              <div>
                <p className="availability"><span /> Open to research opportunities</p>
                <p className="credentials"><GraduationCap size={17} /> Ph.D., UESTC <i /> <MapPin size={15} /> Chengdu</p>
              </div>
            </div>
            <h1 className="display">Yunqiang Pei<span>.</span></h1>
            <h2 className="display">AR <span>×</span> AI Researcher</h2>
            <p className="intro">
              I study how augmented reality and AI can work together as proactive, context-aware assistants.
              My research spans human-agent alignment, multimodal reasoning, and physiological sensing.
            </p>
            <div className="socials">
              <button className="email-btn" type="button" onClick={() => setShowContact(!showContact)} aria-expanded={showContact}>
                <Mail size={17} /> {showContact ? 'Hide email' : 'Email'}
              </button>
              {profileLinks.map(link => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                  <link.icon size={17} />{link.label}
                </a>
              ))}
            </div>
            {showContact && <p className="page-enter mt-3 font-mono text-sm text-brand-700">yqsimonpei3940 [at] hotmail.com</p>}
          </header>

        </div>
      </section>
      <div className="wrap home-content">
      <section>
        <div className="work-head">
          <h2 className="display">Selected Publications</h2>
          <a href="#publications">View all <ArrowUpRight size={17}/></a>
          <div className="arrows">
            <button title="Previous publication" onClick={() => rotate(-1)}><ArrowLeft size={18}/></button>
            <button title="Next publication" onClick={() => rotate(1)}><ArrowRight size={18}/></button>
          </div>
        </div>
        <PaperGallery featured onHardwareSelect={onHardwareSelect} papers={[...papers.slice(offset), ...papers.slice(0, offset)]} />
      </section>
      <section className="grid min-w-0 gap-7 border-b border-line pb-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-brand-700">
            <ScanEye className="h-4 w-4" aria-hidden="true" />
            Research direction
          </div>
          <h2 className="mt-3 text-2xl font-bold text-ink">Human-centered augmented intelligence</h2>
        </div>

        <div>
          <p className="text-base leading-7 text-[#526263] sm:text-lg sm:leading-8">
            I received my Ph.D. in Electronic Information from <strong className="font-semibold text-ink">UESTC</strong> in June 2026 and
            was a visiting student researcher at{' '}
            <a
              href="https://wit.kaist.ac.kr/team"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-800 underline decoration-brand-300 underline-offset-4 transition-colors hover:text-brand-900"
            >
              KAIST&apos;s WIT Lab
            </a>
            . My research lies at the intersection of augmented reality and AI, with a core
            focus on human-agent alignment.
          </p>

          <div className="mt-6 border-l-2 border-brand-500 bg-white px-5 py-4">
            <p className="text-sm font-medium leading-6 text-[#334445] sm:text-base">
              <Sparkles className="mr-2 inline-block h-4 w-4 text-amber-500" aria-hidden="true" />
              Developing a <strong className="font-bold text-brand-800">Proactive AR Assistant</strong>{' '}
              by integrating LLMs with real-time physiological data to anticipate user needs.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {RESEARCH_INTERESTS.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[#cfdad7] bg-white px-3 py-1.5 text-xs font-semibold text-[#4b5d5e]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-label="Current opportunity status"
        className="grid gap-4 border-y border-[#cfe1dc] bg-[#edf7f4] px-5 py-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-emerald-700">
          <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">On the Job Market</h2>
          <p className="mt-1 text-sm leading-6 text-[#586869]">
            Seeking Postdoc, AR-related industry, or Faculty positions. Open to opportunities globally.
          </p>
        </div>
      </section>


      <section>
        <div className="mb-2 flex items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="text-xs font-bold uppercase text-brand-700">Timeline</p>
            <h2 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">News &amp; Updates</h2>
          </div>
          <span className="font-mono text-xs text-[#879492]">{NEWS.length} entries</span>
        </div>

        <div>
          {NEWS.map((item) => (
            <article
              key={`${item.date}-${item.title}`}
              className="grid gap-2 border-b border-[#e3eae8] py-4 sm:grid-cols-[88px_minmax(0,1fr)]"
            >
              <time className="pt-0.5 font-mono text-xs font-semibold text-[#7b8987]">{item.date}</time>
              <div className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 items-center justify-center">
                  {shouldShowCongratsIcon(item.title) && (
                    <img
                      src={CONGRATS_ICON}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4 object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                </span>
                <div className="min-w-0">
                  {item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 text-sm font-bold text-[#243536] transition-colors hover:text-brand-800 hover:underline hover:underline-offset-2"
                    >
                      <span>{item.title}</span>
                      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <h3 className="text-sm font-bold text-[#243536]">{item.title}</h3>
                  )}
                  <p className="mt-1 text-sm leading-6 text-[#667576]">{item.description}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
    </>
  );
};

export default About;
