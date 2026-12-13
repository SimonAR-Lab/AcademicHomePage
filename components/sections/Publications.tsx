import React, { useMemo, useState } from 'react';
import { PUBLICATIONS } from '../../constants';
import { Layers3 } from 'lucide-react';
import PageHeader from '../PageHeader';

import PaperGallery from '../PaperGallery';

interface PublicationsProps {
  onHardwareSelect?: (hardwareId: string) => void;
}

type PublicationFilter = 'all' | 'conference' | 'journal' | 'poster' | 'highlight';

const Publications: React.FC<PublicationsProps> = ({ onHardwareSelect }) => {
  const [filter, setFilter] = useState<PublicationFilter>('all');

  const filteredPubs = useMemo(() => {
    if (filter === 'all') return PUBLICATIONS;
    if (filter === 'highlight') return PUBLICATIONS.filter((publication) => publication.highlight);
    return PUBLICATIONS.filter((publication) => publication.type === filter);
  }, [filter]);

  const sortedPubs = useMemo(() => {
    const originalOrder = new Map(PUBLICATIONS.map((publication, index) => [publication.id, index]));
    return [...filteredPubs].sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return (originalOrder.get(a.id) ?? 0) - (originalOrder.get(b.id) ?? 0);
    });
  }, [filteredPubs]);

  const pubsByYear = useMemo(() => {
    const groups = new Map<number, typeof PUBLICATIONS>();
    sortedPubs.forEach((publication) => {
      const group = groups.get(publication.year) ?? [];
      group.push(publication);
      groups.set(publication.year, group);
    });
    return Array.from(groups.entries());
  }, [sortedPubs]);

  const counts = {
    all: PUBLICATIONS.length,
    highlight: PUBLICATIONS.filter((publication) => publication.highlight).length,
    conference: PUBLICATIONS.filter((publication) => publication.type === 'conference').length,
    journal: PUBLICATIONS.filter((publication) => publication.type === 'journal').length,
    poster: PUBLICATIONS.filter((publication) => publication.type === 'poster').length,
  };

  const filters: Array<{ id: PublicationFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'highlight', label: 'Selected', count: counts.highlight },
    { id: 'conference', label: 'Conference', count: counts.conference },
    { id: 'journal', label: 'Journal', count: counts.journal },
    { id: 'poster', label: 'VRW Posters', count: counts.poster },
  ];

  return (
    <div className="space-y-9">
      <PageHeader
        icon={Layers3}
        eyebrow="Research output"
        title="Publications"
        description="Research in augmented reality, human-AI interaction, and multimodal systems."
        aside={
          <div
            className="flex w-fit max-w-full flex-wrap rounded-md border border-[#cfdad7] bg-white p-1"
            role="group"
            aria-label="Filter publications"
          >
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={`flex shrink-0 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === item.id
                    ? 'bg-brand-700 text-white'
                    : 'text-[#647374] hover:bg-[#f0f4f3] hover:text-[#243536]'
                }`}
              >
                {item.label}
                <span className={filter === item.id ? 'text-brand-100' : 'text-[#97a3a1]'}>{item.count}</span>
              </button>
            ))}
          </div>
        }
      />

      <div className="space-y-10">
        <>
          {sortedPubs.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#7c8a89]">
              No publications found in this category.
            </div>
          ) : (
            pubsByYear.map(([year, publications]) => (
              <section
                key={year}
                className="page-enter space-y-4"
              >
                <div className="flex items-center gap-4">
                  <h2 className="text-2xl font-bold text-ink">{year}</h2>
                  <div className="h-px flex-1 bg-line" />
                  <span className="text-xs font-medium text-[#83918f]">
                    {publications.length} {publications.length === 1 ? 'work' : 'works'}
                  </span>
                </div>

                <PaperGallery papers={publications} onHardwareSelect={onHardwareSelect} />
              </section>
            ))
          )}
        </>
      </div>
    </div>
  );
};

export default Publications;
