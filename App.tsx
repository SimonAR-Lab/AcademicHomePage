import React, { lazy, Suspense, useEffect, useState } from 'react';
import Studio from './components/Studio';
import Navigation from './components/Navigation';
import PrivateAnalytics from './components/PrivateAnalytics';
import About from './components/sections/About';
import { Section } from './types';

const Publications = lazy(() => import('./components/sections/Publications'));
const CV = lazy(() => import('./components/sections/CV'));
const Hardware = lazy(() => import('./components/sections/Hardware'));
const Gallery = lazy(() => import('./components/sections/Gallery'));
const Recommendations = lazy(() => import('./components/sections/Recommendations'));

const SECTION_TITLES: Record<Section, string> = {
  [Section.ABOUT]: 'About',
  [Section.PUBLICATIONS]: 'Publications',
  [Section.CV]: 'Curriculum Vitae',
  [Section.HARDWARE]: 'Research Hardware',
  [Section.GALLERY]: 'Gallery',
  [Section.RECOMMENDATIONS]: 'Recommendations',
};

const getSectionFromHash = (): Section | null => {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return Object.values(Section).includes(hash as Section) ? hash as Section : null;
};

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<Section | null>(getSectionFromHash);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  const [hardwareFocusId, setHardwareFocusId] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const nextSection = getSectionFromHash();
      if (window.location.hash === '#main-content') return;
      setActiveSection(nextSection);
      if (nextSection !== Section.HARDWARE) setHardwareFocusId(null);
    };

    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open], [aria-modal=true]')) window.location.hash = 'studio';
    }
    window.addEventListener('keydown', escape);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('keydown', escape);
    };
  }, []);

  useEffect(() => {
    document.title = `${activeSection ? SECTION_TITLES[activeSection] : "AR × AI Studio"} | Yunqiang Pei`;
  }, [activeSection]);

  const handleHardwareSelect = (hardwareId: string) => {
    setHardwareFocusId(hardwareId);
    window.location.hash = Section.HARDWARE;
  };

  const renderSection = () => {
    switch (activeSection) {
      case Section.ABOUT:
        return <About onHardwareSelect={handleHardwareSelect} />;
      case Section.PUBLICATIONS:
        return <Publications onHardwareSelect={handleHardwareSelect} />;
      case Section.CV:
        return <CV />;
      case Section.HARDWARE:
        return <Hardware focusDeviceId={hardwareFocusId} />;
      case Section.GALLERY:
        return <Gallery />;
      case Section.RECOMMENDATIONS:
        return <Recommendations />;
      default: return null;
    }
  };

  return (
    <div onPointerDown={(event) => {
        if (event.button || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const pulse = document.createElement('span');
        pulse.className = 'click-pulse';
        pulse.style.left = event.clientX + 'px';
        pulse.style.top = event.clientY + 'px';
        document.body.append(pulse);
        pulse.onanimationend = () => pulse.remove();
      }}
      className="studio-shell" data-reading={!!activeSection}>
      <PrivateAnalytics />
      <Studio active={activeSection} dark={dark} toggleTheme={() => setDark(!dark)} />
      <Navigation active={activeSection} />
      {activeSection && <main key={activeSection} id="main-content" className="reader" tabIndex={-1}
        aria-label={SECTION_TITLES[activeSection]} ref={node => {node?.focus({preventScroll:true})}}>
        <div className="reader-body">
          <Suspense fallback={<SectionLoading />}>
            {renderSection()}
          </Suspense>
        </div>
      </main>}
    </div>
  );
};

const SectionLoading: React.FC = () => (
  <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading page">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
  </div>
);

export default App;
