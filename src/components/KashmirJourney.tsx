'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { Link } from '@/libs/I18nNavigation';
import { NorthKashmirSection } from '@/components/NorthKashmirSection';
import {
  basePhotos,
  seasonKeys,
  seasonalPhotos,
  stopKeys,
  type JourneyPhoto,
  type SeasonKey,
} from '@/data/kashmirPhotos';

const stopPositions = [
  new THREE.Vector3(0, 1.4, 21),
  new THREE.Vector3(-8, 0.8, 11),
  new THREE.Vector3(8, 1, 1),
  new THREE.Vector3(-7, 0.8, -9),
  new THREE.Vector3(0, 2, -20),
];

type PhotoFrame = {
  from: JourneyPhoto;
  to: JourneyPhoto;
  mix: number;
  seasonTransition: boolean;
};

function photoUrl(photo: JourneyPhoto, mobile: boolean, avif: boolean) {
  if (mobile) {
    return avif ? photo.mobileAvif : photo.mobileWebp;
  }

  return avif ? photo.avif : photo.webp;
}

function PictureLayer(props: {
  photo: JourneyPhoto;
  mobile: boolean;
  avif: boolean;
  opacity: number;
  scale: number;
  seasonTransition: boolean;
  onTransitionEnd?: () => void;
}) {
  const mobilePosition = props.mobile ? props.photo.mobileFocal : '50% 50%';

  return (
    <picture
      className="journey-photo-layer"
      aria-hidden="true"
      style={{
        opacity: props.opacity,
        transform: `scale(${props.scale})`,
        transition: props.seasonTransition ? 'opacity 420ms ease, transform 420ms ease' : 'none',
        objectPosition: mobilePosition,
      }}
      onTransitionEnd={props.onTransitionEnd}
    >
      <source media="(max-width: 640px)" type="image/avif" srcSet={props.photo.mobileAvif} />
      <source media="(max-width: 640px)" type="image/webp" srcSet={props.photo.mobileWebp} />
      <source type="image/avif" srcSet={props.photo.avif} />
      <img
        src={props.photo.webp}
        srcSet={`${props.photo.webp} 1920w`}
        sizes="100vw"
        alt={props.photo.alt}
        decoding="async"
        fetchPriority="high"
        style={{ objectPosition: mobilePosition }}
      />
    </picture>
  );
}

/** Shows the scroll-driven Kashmir photo journey. */
export function KashmirJourney(props: { siteName: string; availableSeasons: SeasonKey[] }) {
  const t = useTranslations('JourneyPage');
  const navigation = useTranslations('RootLayout');
  const template = useTranslations('BaseTemplate');
  const sceneRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const drawRouteRef = useRef<(() => void) | null>(null);
  const frameRef = useRef<PhotoFrame>({ from: basePhotos.opening, to: basePhotos.opening, mix: 0, seasonTransition: false });
  const activeStopRef = useRef(0);
  const seasonRef = useRef<SeasonKey>('spring');
  const [frame, setFrame] = useState(frameRef.current);
  const [sceneReady, setSceneReady] = useState(false);
  const [activeStop, setActiveStop] = useState(0);
  const [isJourneyVisible, setIsJourneyVisible] = useState(true);
  const [season, setSeason] = useState<SeasonKey>('spring');
  const [isMobile, setIsMobile] = useState(false);
  const [supportsAvif, setSupportsAvif] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const setPhotoFrame = useCallback((nextFrame: PhotoFrame) => {
    frameRef.current = nextFrame;
    setFrame(nextFrame);
  }, []);

  useEffect(() => {
    setIsMobile(window.matchMedia('(max-width: 640px)').matches);
    setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const canvas = document.createElement('canvas');
    setSupportsAvif(canvas.toDataURL('image/avif').startsWith('data:image/avif'));
  }, []);

  useEffect(() => {
    const container = sceneRef.current;
    const scrollRoot = scrollRef.current;
    if (!container || !scrollRoot) {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileQuery = window.matchMedia('(max-width: 640px)');
    const avifSupported = document.createElement('canvas').toDataURL('image/avif').startsWith('data:image/avif');
    const mobile = mobileQuery.matches;
    let renderer: THREE.WebGLRenderer | undefined;
    let disposed = false;
    let animationFrame = 0;
    let loadToken = 0;
    let currentPair = -1;
    let progress = 0;
    const decoded = new Map<string, Promise<boolean>>();

    const decodePhoto = (photo: JourneyPhoto) => {
      const url = photoUrl(photo, mobile, avifSupported);
      let result = decoded.get(url);
      if (!result) {
        result = new Promise<boolean>((resolve) => {
          const image = new Image();
          image.decoding = 'async';
          image.onload = () => resolve(true);
          image.onerror = () => resolve(false);
          image.src = url;
          void image.decode().then(() => resolve(true)).catch(() => {
            if (image.complete) {
              resolve(image.naturalWidth > 0);
            }
          });
        });
        decoded.set(url, result);
      }
      return result;
    };

    const selectedPhoto = (stopIndex: number, selectedSeason: SeasonKey) => {
      const stop = stopKeys[Math.max(0, Math.min(stopKeys.length - 1, stopIndex))]!;
      return props.availableSeasons.includes(selectedSeason)
        ? seasonalPhotos[stop][selectedSeason]
        : basePhotos[stop];
    };

    const updatePhotoPair = async (pair: number, mix: number) => {
      const token = ++loadToken;
      const safePair = Math.max(0, Math.min(stopKeys.length - 2, pair));
      const from = selectedPhoto(safePair, seasonRef.current);
      const to = selectedPhoto(safePair + 1, seasonRef.current);
      const [fromReady, toReady] = await Promise.all([decodePhoto(from), decodePhoto(to)]);
      if (disposed || token !== loadToken || !fromReady || !toReady) {
        return;
      }

      setPhotoFrame({ from, to, mix, seasonTransition: false });
      setSceneReady(true);
    };

    let routeScene: THREE.Scene | undefined;
    let camera: THREE.PerspectiveCamera | undefined;
    let routeCurve: THREE.CatmullRomCurve3 | undefined;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !mobile });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      renderer.autoClear = true;
      container.append(renderer.domElement);

      routeScene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
      routeCurve = new THREE.CatmullRomCurve3(stopPositions, false, 'catmullrom', 0.45);
      const glowLine = new THREE.Mesh(
        new THREE.TubeGeometry(routeCurve, 200, 0.065, 6, false),
        new THREE.MeshBasicMaterial({ color: '#d6c08d', transparent: true, opacity: 0.13 }),
      );
      const routeLine = new THREE.Mesh(
        new THREE.TubeGeometry(routeCurve, 200, 0.012, 6, false),
        new THREE.MeshBasicMaterial({ color: '#fff1cf', transparent: true, opacity: 0.96 }),
      );
      routeScene.add(glowLine, routeLine);

      const markerGeometry = new THREE.SphereGeometry(0.075, 16, 16);
      const markerMaterial = new THREE.MeshBasicMaterial({ color: '#fff1cf' });
      const haloGeometry = new THREE.SphereGeometry(0.2, 16, 16);
      const haloMaterial = new THREE.MeshBasicMaterial({ color: '#f0d6a1', transparent: true, opacity: 0.2, depthWrite: false });
      const ringGeometry = new THREE.TorusGeometry(0.19, 0.012, 6, 28);
      const ringMaterial = new THREE.MeshBasicMaterial({ color: '#f0d6a1', transparent: true, opacity: 0.85 });
      for (const position of stopPositions) {
        const marker = new THREE.Group();
        marker.add(new THREE.Mesh(haloGeometry, haloMaterial));
        marker.add(new THREE.Mesh(markerGeometry, markerMaterial));
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        marker.add(ring);
        marker.position.copy(position);
        routeScene.add(marker);
      }
    } catch {
      renderer?.dispose();
      renderer?.domElement.remove();
    }

    const drawRoute = () => {
      if (disposed || !renderer || !routeScene || !camera || !routeCurve) {
        return;
      }

      const position = routeCurve.getPointAt(progress);
      const ahead = routeCurve.getPointAt(Math.min(progress + 0.025, 1));
      camera.position.copy(position).add(new THREE.Vector3(0, 4.8, 7.5));
      camera.lookAt(ahead.x, ahead.y + 0.5, ahead.z);
      renderer.render(routeScene, camera);
    };
    drawRouteRef.current = drawRoute;

    const reportStop = (scrollProgress: number) => {
      const nextStop = Math.min(stopKeys.length - 1, Math.floor(scrollProgress * (stopKeys.length - 1) + 0.5));
      activeStopRef.current = nextStop;
      setActiveStop(nextStop);
    };

    const onScroll = () => {
      const length = scrollRoot.clientHeight * (stopKeys.length - 1);
      setIsJourneyVisible(scrollRoot.scrollTop < scrollRoot.clientHeight * stopKeys.length);
      progress = length > 0 ? THREE.MathUtils.clamp(scrollRoot.scrollTop / length, 0, 1) : 0;
      reportStop(progress);
      const segment = progress * (stopKeys.length - 1);
      const pair = Math.min(stopKeys.length - 2, Math.floor(segment));
      const rawMix = THREE.MathUtils.clamp(segment - pair, 0, 1);
      const mix = reducedMotion ? (rawMix < 0.5 ? 0 : 1) : rawMix;
      const currentStop = Math.min(stopKeys.length - 1, Math.floor(segment + 0.5));
      for (const adjacentStop of [currentStop - 1, currentStop + 1]) {
        if (adjacentStop >= 0 && adjacentStop < stopKeys.length) {
          void decodePhoto(selectedPhoto(adjacentStop, seasonRef.current));
        }
      }
      const expectedFrom = selectedPhoto(pair, seasonRef.current);
      const expectedTo = selectedPhoto(pair + 1, seasonRef.current);
      const activeFrame = frameRef.current;

      if (pair !== currentPair || activeFrame.from !== expectedFrom || activeFrame.to !== expectedTo) {
        currentPair = pair;
        void updatePhotoPair(pair, mix);
      } else if (!activeFrame.seasonTransition) {
        setPhotoFrame({ ...activeFrame, mix });
      }

      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
      animationFrame = window.requestAnimationFrame(drawRoute);
    };

    const onResize = () => {
      if (renderer && camera) {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      }
      setIsMobile(mobileQuery.matches);
      drawRoute();
      onScroll();
    };

    scrollRoot.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();
    void updatePhotoPair(0, 0);

    return () => {
      disposed = true;
      loadToken += 1;
      window.cancelAnimationFrame(animationFrame);
      scrollRoot.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      drawRouteRef.current = null;
      if (renderer && routeScene) {
        renderer.dispose();
        renderer.domElement.remove();
        routeScene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            if (Array.isArray(object.material)) {
              object.material.forEach((material) => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });
      }
    };
  }, [props.availableSeasons, setPhotoFrame]);

  const finishSeasonTransition = useCallback(() => {
    const current = frameRef.current;
    if (!current.seasonTransition || current.mix < 1) {
      return;
    }
    setPhotoFrame({ from: current.to, to: current.to, mix: 0, seasonTransition: false });
  }, [setPhotoFrame]);

  const handleCardPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const distance = Math.hypot(x, y);
    const tilt = Math.min(4, distance * 8);
    const direction = distance === 0 ? 0 : tilt / distance;
    event.currentTarget.style.setProperty('--card-tilt-x', `${-y * direction}deg`);
    event.currentTarget.style.setProperty('--card-tilt-y', `${x * direction}deg`);
  };

  const resetCardTilt = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--card-tilt-x', '0deg');
    event.currentTarget.style.setProperty('--card-tilt-y', '0deg');
  };

  const selectSeason = async (nextSeason: SeasonKey) => {
    const nextStop = activeStopRef.current;
    const stop = stopKeys[nextStop]!;
    const previousPhoto = props.availableSeasons.includes(seasonRef.current)
      ? seasonalPhotos[stop][seasonRef.current]
      : basePhotos[stop];
    const nextPhoto = seasonalPhotos[stop][nextSeason];
    seasonRef.current = nextSeason;
    setSeason(nextSeason);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhotoFrame({ from: nextPhoto, to: nextPhoto, mix: 0, seasonTransition: false });
      return;
    }

    const urls = [photoUrl(previousPhoto, isMobile, supportsAvif), photoUrl(nextPhoto, isMobile, supportsAvif)];
    const allReady = await Promise.all(urls.map(async (url) => {
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
        return true;
      } catch {
        return image.complete && image.naturalWidth > 0;
      }
    }));
    if (!allReady.every(Boolean)) {
      return;
    }

    setPhotoFrame({ from: previousPhoto, to: nextPhoto, mix: 0, seasonTransition: true });
    window.requestAnimationFrame(() => {
      setPhotoFrame({ from: previousPhoto, to: nextPhoto, mix: 1, seasonTransition: true });
    });
  };

  const photoProgress = frame.seasonTransition ? frame.mix : frame.mix;

  return (
    <>
      <div ref={sceneRef} className="journey-scene fixed inset-0 z-[60]" aria-hidden="true">
        <PictureLayer
          photo={frame.from}
          mobile={isMobile}
          avif={supportsAvif}
          opacity={1}
          scale={prefersReducedMotion ? 1 : 1 + photoProgress * 0.05}
          seasonTransition={frame.seasonTransition}
        />
        <PictureLayer
          photo={frame.to}
          mobile={isMobile}
          avif={supportsAvif}
          opacity={photoProgress}
          scale={prefersReducedMotion ? 1 : 1.05 - photoProgress * 0.05}
          seasonTransition={frame.seasonTransition}
          onTransitionEnd={finishSeasonTransition}
        />
        <div className="journey-canvas-layer absolute inset-0" />
      </div>
      <div
        ref={scrollRef}
        className="journey-scroll fixed inset-0 z-[61] overflow-y-auto overscroll-contain text-[#f7f6f0]"
        aria-label={t('scroll_region_label')}
        tabIndex={0}
      >
        {isJourneyVisible && <div className="fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-[64] px-3 sm:hidden">
          <details className="relative w-fit">
            <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border border-white/35 bg-[#172e3b]/65 px-4 text-xs font-bold text-white shadow-lg backdrop-blur-md">
              {navigation('menu_label')}
            </summary>
            <nav
              className="absolute left-0 z-[65] mt-2 w-56 rounded-2xl border border-white/20 bg-[#173242]/95 p-3 shadow-xl backdrop-blur-md"
              aria-label={template('main_navigation_label')}
            >
              <ul className="flex flex-col gap-1 text-sm font-semibold text-white">
                <li><Link className="block rounded-xl px-3 py-3 hover:bg-white/10" href="/">{navigation('home_link')}</Link></li>
                <li><Link className="block rounded-xl px-3 py-3 hover:bg-white/10" href="/destinations/">{navigation('destinations_link')}</Link></li>
                <li><Link className="block rounded-xl px-3 py-3 hover:bg-white/10" href="/tours/">{navigation('tours_link')}</Link></li>
                <li><Link className="block rounded-xl px-3 py-3 hover:bg-white/10" href="/about/">{navigation('about_link')}</Link></li>
                <li><Link className="block rounded-xl px-3 py-3 hover:bg-white/10" href="/faq/">{navigation('faq_link')}</Link></li>
                <li><Link className="block rounded-xl px-3 py-3 hover:bg-white/10" href="/contact/">{navigation('contact_link')}</Link></li>
              </ul>
            </nav>
          </details>
        </div>}

        {isJourneyVisible && props.availableSeasons.length > 0 && (
          <nav className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-[63] flex justify-end px-3 sm:top-6 sm:px-10" aria-label={t('season_label')}>
            <div className="pointer-events-auto flex gap-0.5 rounded-full border border-white/30 bg-[#172e3b]/45 p-1 shadow-lg backdrop-blur-md">
              {seasonKeys.filter((seasonKey) => props.availableSeasons.includes(seasonKey)).map((seasonKey) => (
                <button
                  key={seasonKey}
                  type="button"
                  aria-pressed={season === seasonKey}
                  onClick={() => void selectSeason(seasonKey)}
                  className={`min-h-11 rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] transition sm:px-3 ${
                    season === seasonKey ? 'bg-[#f3eee3] text-[#193442]' : 'text-white/80 hover:bg-white/15'
                  }`}
                >
                  {t(`seasons.${seasonKey}`)}
                </button>
              ))}
            </div>
          </nav>
        )}

        {isJourneyVisible && props.availableSeasons.includes(season) && (
          <div className={`season-particles season-particles--${season} pointer-events-none fixed inset-0 z-[62]`} aria-hidden="true">
            {Array.from({ length: 18 }, (_, index) => <span key={index} />)}
          </div>
        )}

        {isJourneyVisible && <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] top-auto z-[62] mx-auto max-w-7xl translate-y-0 px-3 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 sm:px-10">
          <div
            key={activeStop}
            className="journey-card pointer-events-auto ml-auto max-w-[430px] rounded-2xl border border-l-[#e2c18c]/80 bg-[#173242]/88 px-4 py-4 shadow-[0_30px_80px_rgba(4,14,20,0.38),0_8px_24px_rgba(4,14,20,0.22)] backdrop-blur-md sm:px-8 sm:py-7"
            onPointerMove={handleCardPointerMove}
            onPointerLeave={resetCardTilt}
          >
            <p className="journey-card-raised text-[9px] font-bold uppercase tracking-[0.24em] text-[#e5c895] sm:text-[10px] sm:tracking-[0.28em]">
              {t('checkpoint_label', { number: String(activeStop + 1).padStart(2, '0') })}
            </p>
            <h1 className="journey-card-raised mt-1 font-serif text-2xl leading-tight sm:mt-2 sm:text-4xl">
              {t(`stops.${stopKeys[activeStop] ?? 'opening'}.name`)}
            </h1>
            <p className="mt-2 text-xs leading-5 text-white/85 sm:mt-3 sm:text-sm sm:leading-6">
              {t(`stops.${stopKeys[activeStop] ?? 'opening'}.copy`)}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 sm:mt-4">
              <p className="text-[11px] leading-4 text-white/75 sm:text-xs sm:leading-5">
                <span className="font-semibold text-[#e5c895]">{t('best_season_label')}: </span>
                {t(`stops.${stopKeys[activeStop] ?? 'opening'}.best_season`)}
              </p>
              <a
                href="#trip-enquiry"
                className="journey-card-raised pointer-events-auto inline-flex min-h-11 shrink-0 items-center rounded-full border border-white/60 bg-[#f3eee3]/90 px-4 py-3 text-xs font-bold tracking-wide text-[#193442] shadow-lg backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-4 sm:py-2.5"
              >
                {t('plan_trip')}
              </a>
            </div>
            <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/60 sm:mt-4 sm:text-[10px] sm:tracking-[0.22em]">
              {t('scroll_hint')}
            </p>
          </div>
        </div>}

        <main className="relative z-[61]">
          {stopKeys.map((stopKey, index) => (
            <section
              key={stopKey}
              id={stopKey}
              className="journey-stop relative flex min-h-svh items-end px-6 pb-9 pt-28 sm:px-10 sm:pb-12"
              aria-label={t(`stops.${stopKey}.name`)}
            >
              <div className="mx-auto flex w-full max-w-7xl items-end justify-between">
                <div className="max-w-xs text-white/75 drop-shadow">
                  <span className="font-serif text-sm">{String(index + 1).padStart(2, '0')}</span>
                  <span className="mx-3 inline-block h-px w-8 bg-white/60 align-middle" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">{t(`stops.${stopKey}.name`)}</span>
                </div>
              </div>
            </section>
          ))}
          <NorthKashmirSection scrollRootRef={scrollRef} />
          <section
            id="trip-enquiry"
            className="journey-stop relative flex min-h-svh items-center px-6 py-28 sm:px-10"
            aria-labelledby="journey-enquiry-title"
          >
            <div className="mx-auto w-full max-w-7xl">
              <div className="max-w-xl border-l border-[#e2c18c]/70 bg-[#173242]/80 px-7 py-8 shadow-2xl backdrop-blur-md sm:px-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#e5c895]">{t('enquiry_label')}</p>
                <h2 id="journey-enquiry-title" className="mt-3 font-serif text-4xl">{t('enquiry_title')}</h2>
                <p className="mt-4 text-sm leading-6 text-white/80">{t('enquiry_placeholder')}</p>
              </div>
            </div>
          </section>
        </main>

        {!sceneReady && (
          <div className="fixed inset-0 z-[70] grid place-items-center bg-[#173242] text-center" role="status" aria-live="polite">
            <div>
              <div className="mx-auto mb-5 h-10 w-10 animate-pulse rounded-full border border-[#e5c895]/70 bg-[#e5c895]/20" />
              <p className="font-serif text-xl text-white">{t('loading')}</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
