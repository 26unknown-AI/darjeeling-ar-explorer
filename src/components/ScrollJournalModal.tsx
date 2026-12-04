import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Coins,
  ExternalLink,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { ReadAloudButton } from './ReadAloudButton';
import {
  SCROLL_JOURNAL_DOCUMENTS,
  SCROLL_JOURNAL_PAGE_COUNT,
  SCROLL_JOURNAL_SITES,
} from '../data/darjeelingSites';
import { DarjeelingSite } from '../types/game';

declare global {
  interface ImportMeta {
    glob(
      pattern: string,
      options: { eager: true; import: 'default' }
    ): Record<string, string>;
  }
}

export const PAGE_UNLOCK_COINS = 25;
export const PAGE_UNLOCK_EXP = 50;

const compareImagePaths = (pathA: string, pathB: string) =>
  pathA.localeCompare(pathB, undefined, { sensitivity: 'base' });

const PHOTOCARD_ENTRIES = Object.entries(
  import.meta.glob('../assets/photocards/*.{png,jpg,jpeg,webp}', {
    eager: true,
    import: 'default',
  }) as Record<string, string>
).sort(([pathA], [pathB]) => compareImagePaths(pathA, pathB));

const JOURNAL_IMAGE_ENTRIES = Object.entries(
  import.meta.glob('../assets/journal/**/*.{png,jpg,jpeg,webp}', {
    eager: true,
    import: 'default',
  }) as Record<string, string>
).sort(([pathA], [pathB]) => compareImagePaths(pathA, pathB));

const PHOTOCARD_KEYWORDS: Record<string, string[]> = {
  'ghoom-station-monastery': ['ghoom'],
  'padmaja-naidu-zoo': ['padma', 'zoo'],
  'lloyd-botanical-garden': ['botanical'],
  'chowrasta-mall': ['mall'],
  'dhr-toy-train': ['train', 'toy'],
  'batasia-loop': ['batasia'],
  'tiger-hill': ['tiger'],
  'happy-valley-tea': ['happy', 'valley'],
};

const JOURNAL_SLUGS: Record<string, string> = {
  'ghoom-station-monastery': 'ghoom-monastery',
  'padmaja-naidu-zoo': 'padma-zoo',
  'lloyd-botanical-garden': 'botanical-garden',
  'chowrasta-mall': 'mall',
  'dhr-toy-train': 'toy-train',
  'batasia-loop': 'batasia-loop',
  'tiger-hill': 'tiger-hill',
  'happy-valley-tea': 'happy-valley',
  'hmi-darjeeling': 'hmi-darjeeling',
  'peace-pagoda': 'peace-pagoda',
};

const JOURNAL_EXTRA_SLUGS: Record<string, string[]> = {
  'ghoom-station-monastery': ['ghoom', 'ghoom-monastery', 'ghoom-station-monastery'],
  'padmaja-naidu-zoo': ['padmaja-naidu', 'padma-zoo', 'padmaja-naidu-zoo'],
  'lloyd-botanical-garden': ['lloyd-botanical-garden', 'botanical-garden'],
  'chowrasta-mall': ['chowrasta', 'mall', 'chowrasta-mall'],
  'dhr-toy-train': ['dhr-toy-train', 'toy-train'],
  'batasia-loop': ['batasia', 'batasia-loop'],
  'tiger-hill': ['tiger-hill'],
  'happy-valley-tea': ['happy-valley', 'happy-valley-tea'],
  'hmi-darjeeling': ['hmi', 'hmi-darjeeling'],
  'peace-pagoda': ['peace-pagoda'],
};

const SITE_COVER_IMAGES: Record<string, string> = {};
for (const site of SCROLL_JOURNAL_SITES) {
  const keywords = PHOTOCARD_KEYWORDS[site.id] ?? [];
  const match = PHOTOCARD_ENTRIES.find(([path]) => {
    const filename = path.split('/').pop()?.toLowerCase() ?? '';
    return keywords.some((keyword) => filename.includes(keyword));
  });
  if (match) {
    SITE_COVER_IMAGES[site.id] = match[1];
  }
}

const JOURNAL_IMAGES_BY_SLUG = JOURNAL_IMAGE_ENTRIES.reduce<
  Record<string, string[]>
>((groupedImages, [path, imageUrl]) => {
  const segments = path.split('/');
  const journalFolderIndex = segments.indexOf('journal');
  if (journalFolderIndex + 2 >= segments.length) {
    return groupedImages;
  }
  const slug = segments[journalFolderIndex + 1];
  if (slug) {
    (groupedImages[slug] ??= []).push(imageUrl);
  }
  return groupedImages;
}, {});

const JOURNAL_EXTRA_IMAGES: Record<string, string> = {};
for (const site of SCROLL_JOURNAL_SITES) {
  const expectedFilenames = new Set(
    (JOURNAL_EXTRA_SLUGS[site.id] ?? []).map((slug) => `${slug}-extra`)
  );
  const match = JOURNAL_IMAGE_ENTRIES.find(([path]) => {
    const filename = path
      .slice(path.lastIndexOf('/') + 1)
      .replace(/\.[^.]+$/, '')
      .toLowerCase();
    return expectedFilenames.has(filename);
  });
  if (match) {
    JOURNAL_EXTRA_IMAGES[site.id] = match[1];
  }
}

interface ScrollJournalModalProps {
  unlockedPagesBySite: Record<string, number[]>;
  coins: number;
  exp: number;
  onUnlockPageWithCoins: (siteId: string, pageNumber: number) => void;
  onUnlockPageWithExp: (siteId: string, pageNumber: number) => void;
  onClose: () => void;
}

interface PhotocardImageProps {
  site: DarjeelingSite;
  imageUrl?: string;
}

const PhotocardImage: React.FC<PhotocardImageProps> = ({ site, imageUrl }) => (
  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
    {imageUrl ? (
      <img
        src={imageUrl}
        alt={site.name}
        className="h-full w-full object-cover"
      />
    ) : (
      <div
        role="img"
        aria-label={`${site.name} photocard placeholder`}
        className="h-full w-full"
        style={{
          backgroundImage: `linear-gradient(135deg, #F5EBDD 0%, #E8DFD2 58%, ${site.accentColor}33 100%)`,
        }}
      />
    )}
  </div>
);

export const ScrollJournalModal: React.FC<ScrollJournalModalProps> = ({
  unlockedPagesBySite,
  coins,
  exp,
  onUnlockPageWithCoins,
  onUnlockPageWithExp,
  onClose,
}) => {
  const [selectedSite, setSelectedSite] = useState<DarjeelingSite | null>(null);
  const [selectedPageNumber, setSelectedPageNumber] = useState(1);

  const totalUnlocked = SCROLL_JOURNAL_SITES.reduce(
    (sum, site) =>
      sum +
      (unlockedPagesBySite[site.id] ?? []).filter(
      (pageNumber) =>
        pageNumber >= 1 && pageNumber <= SCROLL_JOURNAL_PAGE_COUNT
      ).length,
    0
  );
  const selectedPage = selectedSite
    ? SCROLL_JOURNAL_DOCUMENTS[selectedSite.id]?.[selectedPageNumber - 1]
    : undefined;
  const selectedPagePhoto = selectedSite
    ? (selectedPageNumber === 1
        ? JOURNAL_EXTRA_IMAGES[selectedSite.id]
        : undefined) ??
      JOURNAL_IMAGES_BY_SLUG[JOURNAL_SLUGS[selectedSite.id]]?.[
        selectedPageNumber - 1
      ] ??
      SITE_COVER_IMAGES[selectedSite.id]
    : undefined;
  const selectedPageUnlocked = selectedSite
    ? (unlockedPagesBySite[selectedSite.id] ?? []).includes(selectedPageNumber)
    : false;
  const selectedSiteUnlockedCount = selectedSite
    ? (unlockedPagesBySite[selectedSite.id] ?? []).filter(
        (pageNumber) =>
          pageNumber >= 1 && pageNumber <= SCROLL_JOURNAL_PAGE_COUNT
      ).length
    : 0;
  const pageSpeechText =
    selectedSite && selectedPage
      ? selectedPageUnlocked
        ? [
            selectedSite.name,
            selectedPage.title,
            ...selectedPage.upperParagraphs,
            ...selectedPage.lowerParagraphs,
            ...(selectedPage.milestones ?? []).map(
              (milestone) => `${milestone.year}. ${milestone.event}`
            ),
            ...(selectedPage.references ?? []).map(
              (reference) => reference.label
            ),
          ].join(' ')
        : `${selectedSite.name}. ${selectedSite.history}. This journal page is locked.`
      : '';

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-2 backdrop-blur-sm sm:p-4">
      <div className="flex max-h-[calc(100%_-_1rem)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF7F2] text-slate-800 shadow-2xl sm:rounded-3xl">
        <header className="flex items-center justify-between gap-3 border-b border-stone-200 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {selectedSite && (
              <button
                type="button"
                onClick={() => setSelectedSite(null)}
                aria-label="Back to site photocards"
                className="shrink-0 rounded-full p-2 text-slate-600 transition hover:bg-stone-200"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-800">
                Missions · Scroll
              </p>
              <h2 className="truncate text-base font-bold text-slate-800 sm:text-lg">
                {selectedSite
                  ? selectedSite.name
                  : 'Darjeeling Archival Scroll Journal'}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedSite
                  ? `${selectedSiteUnlockedCount} of ${SCROLL_JOURNAL_PAGE_COUNT} pages unlocked`
                  : `${totalUnlocked} of ${SCROLL_JOURNAL_SITES.length * SCROLL_JOURNAL_PAGE_COUNT} archival pages unlocked`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Scroll Journal"
            className="shrink-0 rounded-full p-2 text-slate-600 transition hover:bg-stone-200"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {!selectedSite ? (
          <div className="overflow-y-auto p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SCROLL_JOURNAL_SITES.map((site) => {
                const unlockedCount = (
                  unlockedPagesBySite[site.id] ?? []
                ).filter(
                  (pageNumber) =>
                    pageNumber >= 1 &&
                    pageNumber <= SCROLL_JOURNAL_PAGE_COUNT
                ).length;

                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => {
                      setSelectedPageNumber(1);
                      setSelectedSite(site);
                    }}
                    className="group overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-sm transition hover:border-stone-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
                  >
                    <PhotocardImage
                      site={site}
                      imageUrl={SITE_COVER_IMAGES[site.id]}
                    />
                    <div className="p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="flex min-w-0 items-start gap-2 text-sm font-bold text-slate-800">
                          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                          <span>{site.name}</span>
                        </h3>
                        <span className="shrink-0 text-xs font-medium text-slate-500">
                          {unlockedCount}/{SCROLL_JOURNAL_PAGE_COUNT}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {site.history}
                      </p>
                      <p className="mt-2 text-[11px] font-medium text-slate-500">
                        {site.category} <span aria-hidden="true">·</span>{' '}
                        {site.elevation}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="overflow-y-auto px-2 py-4 sm:px-6 sm:py-6">
            {selectedPage && (
              <article className="mx-auto w-full max-w-[794px] rounded-sm border border-stone-200 bg-white px-4 py-5 shadow-sm sm:px-10 sm:py-9">
                <div className="border-b-2 border-slate-800 pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Darjeeling Heritage Archive
                      </p>
                      <h1 className="mt-2 text-xl font-bold leading-tight text-slate-800 sm:text-2xl">
                        {selectedSite.name}
                      </h1>
                      <p className="mt-1 text-sm font-semibold text-slate-600">
                        {selectedPage.title}
                      </p>
                    </div>
                    <span className="shrink-0 rounded border border-stone-300 px-2 py-1 text-xs font-semibold text-slate-600">
                      Page {selectedPageNumber} of {SCROLL_JOURNAL_PAGE_COUNT}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="font-semibold text-slate-500">Category</dt>
                      <dd className="mt-0.5 text-slate-800">
                        {selectedSite.category}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">Elevation</dt>
                      <dd className="mt-0.5 text-slate-800">
                        {selectedSite.elevation}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="font-semibold text-slate-500">Document ID</dt>
                      <dd className="mt-0.5 font-mono text-slate-800">
                        DJE-{selectedSite.id.toUpperCase()}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-4">
                    <ReadAloudButton
                      key={`${selectedSite.id}-${selectedPageNumber}`}
                      text={pageSpeechText}
                      label="Read page aloud"
                    />
                  </div>
                </div>

                {selectedPageUnlocked ? (
                  <>
                    <section className="mt-6">
                      <h2 className="text-sm font-bold text-slate-800">
                        {selectedPage.title}
                      </h2>
                      {selectedPage.upperParagraphs.map((paragraph, index) => (
                        <p
                          key={index}
                          className="mt-2 text-justify text-sm leading-7 text-slate-700"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </section>

                    <figure className="my-5">
                      <div className="overflow-hidden border border-stone-200">
                        <PhotocardImage
                          site={selectedSite}
                          imageUrl={selectedPagePhoto}
                        />
                      </div>
                      <figcaption className="mt-1.5 text-[11px] text-slate-500">
                        Fig. {selectedPageNumber}.1 — Archival &amp; Field Plate
                        <span className="ml-1">
                          ({selectedSite.name}; {selectedPage.era})
                        </span>
                      </figcaption>
                    </figure>

                    <section>
                      {selectedPage.lowerParagraphs.map((paragraph, index) => (
                        <p
                          key={index}
                          className="mt-2 text-justify text-sm leading-7 text-slate-700"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </section>

                    {selectedPage.milestones && (
                      <section className="mt-5">
                        <h2 className="text-sm font-bold text-slate-800">
                          Chronological Milestones
                        </h2>
                        <ol className="mt-2 space-y-2 border-l border-stone-300 pl-4">
                          {selectedPage.milestones.map((milestone) => (
                            <li
                              key={`${milestone.year}-${milestone.event}`}
                              className="text-sm leading-relaxed text-slate-700"
                            >
                              <span className="font-semibold text-slate-800">
                                {milestone.year}
                              </span>
                              <span className="ml-2">{milestone.event}</span>
                            </li>
                          ))}
                        </ol>
                      </section>
                    )}

                    {selectedPage.references && (
                      <section className="mt-5 border-t border-stone-200 pt-4">
                        <h2 className="text-sm font-bold text-slate-800">
                          Verified References
                        </h2>
                        <ul className="mt-2 space-y-2">
                          {selectedPage.references.map((reference) => (
                            <li key={reference.url}>
                              <a
                                href={reference.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-start gap-1.5 break-all text-sm text-sky-800 underline decoration-sky-800/40 underline-offset-2 hover:text-sky-950"
                              >
                                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                <span>{reference.label}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </>
                ) : (
                  <>
                    <figure className="my-5">
                      <div className="overflow-hidden border border-stone-200">
                        <PhotocardImage
                          site={selectedSite}
                          imageUrl={selectedPagePhoto}
                        />
                      </div>
                      <figcaption className="mt-1.5 text-[11px] text-slate-500">
                        Fig. {selectedPageNumber}.1 — Archival &amp; Field Plate
                      </figcaption>
                    </figure>
                    <div className="rounded-lg border border-stone-200 bg-[#FAF7F2] p-4 sm:p-5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Lock className="h-4 w-4" />
                        This archival page is locked
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Collect a random scroll drop in AR or unlock this page
                        now.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={coins < PAGE_UNLOCK_COINS}
                          onClick={() =>
                            onUnlockPageWithCoins(
                              selectedSite.id,
                              selectedPageNumber
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Coins className="h-3.5 w-3.5" />
                          {PAGE_UNLOCK_COINS} Coins
                        </button>
                        <button
                          type="button"
                          disabled={exp < PAGE_UNLOCK_EXP}
                          onClick={() =>
                            onUnlockPageWithExp(
                              selectedSite.id,
                              selectedPageNumber
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {PAGE_UNLOCK_EXP} EXP
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <div className="mt-8 border-t border-stone-200 pt-4">
                  <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={selectedPageNumber === 1}
                      onClick={() =>
                        setSelectedPageNumber((pageNumber) =>
                          Math.max(1, pageNumber - 1)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>
                    <nav
                      aria-label="Documentation pages"
                      className="flex items-center gap-1.5"
                    >
                      {Array.from(
                        { length: SCROLL_JOURNAL_PAGE_COUNT },
                        (_, index) => {
                        const pageNumber = index + 1;
                        const unlocked = (
                          unlockedPagesBySite[selectedSite.id] ?? []
                        ).includes(pageNumber);

                        return (
                          <button
                            key={pageNumber}
                            type="button"
                            aria-current={
                              selectedPageNumber === pageNumber
                                ? 'page'
                                : undefined
                            }
                            aria-label={`Page ${pageNumber}${
                              unlocked ? ', unlocked' : ', locked'
                            }`}
                            onClick={() => setSelectedPageNumber(pageNumber)}
                            className={`h-9 min-w-9 rounded-md border px-2 text-xs font-semibold transition ${
                              selectedPageNumber === pageNumber
                                ? 'border-slate-800 bg-slate-800 text-white'
                                : unlocked
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                                  : 'border-stone-300 bg-white text-slate-600 hover:bg-stone-100'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                        }
                      )}
                    </nav>
                    <button
                      type="button"
                      disabled={
                        selectedPageNumber === SCROLL_JOURNAL_PAGE_COUNT
                      }
                      onClick={() =>
                        setSelectedPageNumber((pageNumber) =>
                          Math.min(
                            SCROLL_JOURNAL_PAGE_COUNT,
                            pageNumber + 1
                          )
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
