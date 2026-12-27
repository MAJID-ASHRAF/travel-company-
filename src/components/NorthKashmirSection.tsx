'use client';

import { useLocale } from 'next-intl';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import * as THREE from 'three';
import { Link } from '@/libs/I18nNavigation';
import { northKashmirContent, type NorthKashmirDestination } from '@/data/northKashmir';

const layerMasks = [
  [[0, 0], [1, 0], [1, 0.38], [0.78, 0.35], [0.53, 0.32], [0.27, 0.36], [0, 0.33]],
  [[0, 0.29], [0.2, 0.35], [0.38, 0.33], [0.54, 0.38], [0.75, 0.33], [1, 0.37], [1, 0.68], [0.74, 0.66], [0.5, 0.7], [0.25, 0.67], [0, 0.7]],
  [[0, 0.59], [0.22, 0.65], [0.47, 0.66], [0.72, 0.62], [1, 0.65], [1, 0.84], [0.73, 0.81], [0.48, 0.86], [0.22, 0.8], [0, 0.84]],
  [[0, 0.75], [0.24, 0.82], [0.5, 0.8], [0.73, 0.85], [1, 0.78], [1, 1], [0, 1]],
] as const;

const layerDepths = [-7, -4, -1, 2] as const;

function createMask(points: readonly (readonly [number, number])[]) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Could not create the North Kashmir photo layer mask.');
  }

  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  context.shadowColor = '#fff';
  context.shadowBlur = 12;
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) {
      context.moveTo(x * canvas.width, y * canvas.height);
    } else {
      context.lineTo(x * canvas.width, y * canvas.height);
    }
  });
  context.closePath();
  context.fill();
  return new THREE.CanvasTexture(canvas);
}

function NorthKashmirPhoto(props: {
  destination: NorthKashmirDestination;
  locale: 'en' | 'fr';
  loading: 'eager' | 'lazy';
}) {
  return (
    <picture className="block h-full w-full">
      <source media="(max-width: 640px)" type="image/avif" srcSet={props.destination.photo.mobile.replace('.webp', '.avif')} />
      <source media="(max-width: 640px)" type="image/webp" srcSet={props.destination.photo.mobile} />
      <source type="image/avif" srcSet={props.destination.photo.desktop.replace('.webp', '.avif')} />
      <img
        className="h-full w-full object-cover"
        src={props.destination.photo.desktop}
        alt={props.destination.photo.alt[props.locale]}
        loading={props.loading}
        decoding="async"
        sizes="(max-width: 640px) 100vw, (max-width: 1200px) 60vw, 900px"
      />
    </picture>
  );
}

/** Introduces North Kashmir with a layered photo scene and a single featured destination. */
export function NorthKashmirSection(props: { scrollRootRef: RefObject<HTMLDivElement | null> }) {
  const locale = useLocale() === 'fr' ? 'fr' : 'en';
  const openingRef = useRef<HTMLDivElement>(null);
  const openingImageRef = useRef<HTMLPictureElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const rendererRef = useRef<(() => void) | null>(null);
  const visibleRef = useRef(false);
  const sceneSuccessRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isNear, setIsNear] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);
    const onMotionChange = () => setPrefersReducedMotion(motionQuery.matches);
    motionQuery.addEventListener('change', onMotionChange);
    return () => motionQuery.removeEventListener('change', onMotionChange);
  }, []);

  useEffect(() => {
    const root = props.scrollRootRef.current;
    const opening = openingRef.current;
    if (!root || !opening) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      visibleRef.current = true;
      return;
    }

    const preloadObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setIsNear(true);
        preloadObserver.disconnect();
      }
    }, { root, rootMargin: '360px 0px' });
    const visibilityObserver = new IntersectionObserver((entries) => {
      visibleRef.current = entries.some((entry) => entry.isIntersecting);
      if (visibleRef.current) {
        rendererRef.current?.();
      }
    }, { root, threshold: 0.01 });

    preloadObserver.observe(opening);
    visibilityObserver.observe(opening);
    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
      visibleRef.current = false;
    };
  }, [props.scrollRootRef]);

  useEffect(() => {
    const root = props.scrollRootRef.current;
    const opening = openingRef.current;
    const canvas = canvasRef.current;
    if (!isNear || prefersReducedMotion || !root || !opening || !canvas) {
      setSceneReady(false);
      return;
    }

    let renderer: THREE.WebGLRenderer | undefined;
    let texture: THREE.Texture | undefined;
    let disposed = false;
    let resizeFrame = 0;
    const masks: THREE.CanvasTexture[] = [];
    const geometries: THREE.PlaneGeometry[] = [];
    const materials: THREE.MeshBasicMaterial[] = [];
    const planes: THREE.Mesh[] = [];
    sceneSuccessRef.current = false;

    try {
      const isMobile = window.matchMedia('(max-width: 640px)').matches;
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
      renderer.setClearColor(0x9aa7a1, 1);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#9aa7a1');
      scene.fog = new THREE.Fog('#b5bdb8', 21, 48);
      const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
      const startZ = 20;
      camera.position.set(0, 0, startZ);
      camera.lookAt(0, 0, 0);

      const photo = new Image();
      photo.decoding = 'async';
      photo.src = isMobile ? '/north-kashmir/opening-mobile.webp' : '/north-kashmir/opening.webp';

      const resize = () => {
        if (!renderer || disposed) {
          return;
        }
        const bounds = opening.getBoundingClientRect();
        if (bounds.width === 0 || bounds.height === 0) {
          return;
        }
        renderer.setSize(bounds.width, bounds.height, false);
        camera.aspect = bounds.width / bounds.height;
        camera.updateProjectionMatrix();
        if (texture) {
          const imageAspect = photo.naturalWidth / photo.naturalHeight;
          const initialHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
          geometries.forEach((geometry, index) => {
            const plane = planes[index]!;
            const distance = startZ - layerDepths[index]!;
            const height = initialHeight * distance * 1.18;
            geometry.dispose();
            const nextGeometry = new THREE.PlaneGeometry(height * imageAspect, height);
            plane.geometry = nextGeometry;
            geometries[index] = nextGeometry;
          });
        }
      };

      const draw = () => {
        if (disposed || !renderer || !visibleRef.current || !texture) {
          return;
        }
        const rootBounds = root.getBoundingClientRect();
        const openingTop = root.scrollTop + opening.getBoundingClientRect().top - rootBounds.top;
        const progress = THREE.MathUtils.clamp((root.scrollTop - openingTop) / Math.max(opening.clientHeight, 1), 0, 1);
        camera.position.z = startZ - progress * 2.6;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };
      rendererRef.current = draw;

      const onScroll = () => {
        if (openingImageRef.current) {
          const rootBounds = root.getBoundingClientRect();
          const openingTop = root.scrollTop + opening.getBoundingClientRect().top - rootBounds.top;
          const progress = THREE.MathUtils.clamp((root.scrollTop - openingTop) / Math.max(opening.clientHeight, 1), 0, 1);
          openingImageRef.current.style.opacity = !sceneSuccessRef.current || prefersReducedMotion ? '1' : String(Math.min(1, progress / 0.2));
        }
        draw();
      };
      const onResize = () => {
        window.cancelAnimationFrame(resizeFrame);
        resizeFrame = window.requestAnimationFrame(() => {
          resize();
          draw();
        });
      };

      root.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      resize();
      onScroll();

      void photo.decode().then(() => {
        if (disposed) {
          return;
        }
        texture = new THREE.Texture(photo);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(renderer?.capabilities.getMaxAnisotropy() ?? 1, 4);
        texture.needsUpdate = true;
        layerMasks.forEach((points, index) => {
          const alphaMap = createMask(points);
          const geometry = new THREE.PlaneGeometry(1, 1);
          const material = new THREE.MeshBasicMaterial({ map: texture, alphaMap, transparent: true, depthWrite: false, side: THREE.DoubleSide });
          const plane = new THREE.Mesh(geometry, material);
          plane.position.z = layerDepths[index]!;
          plane.renderOrder = index;
          scene.add(plane);
          planes.push(plane);
          masks.push(alphaMap);
          geometries.push(geometry);
          materials.push(material);
        });
        resize();
        sceneSuccessRef.current = true;
        setSceneReady(true);
        draw();
      }).catch(() => {
        sceneSuccessRef.current = false;
        setSceneReady(false);
      });

      return () => {
        disposed = true;
        sceneSuccessRef.current = false;
        rendererRef.current = null;
        window.cancelAnimationFrame(resizeFrame);
        root.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        texture?.dispose();
        masks.forEach((mask) => mask.dispose());
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
        renderer?.dispose();
      };
    } catch {
      sceneSuccessRef.current = false;
      renderer?.dispose();
      rendererRef.current = null;
      setSceneReady(false);
      return undefined;
    }
  }, [isNear, prefersReducedMotion, props.scrollRootRef]);

  const activeDestination = northKashmirContent.destinations[activeIndex]!;

  const handleCardPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') {
      pointerStartRef.current = { x: event.clientX, y: event.clientY };
    }
  };

  const handleCardPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) {
      return;
    }
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY)) {
      return;
    }
    setActiveIndex((index) => (index + (deltaX < 0 ? 1 : northKashmirContent.destinations.length - 1)) % northKashmirContent.destinations.length);
  };

  const handleCardPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion) {
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--north-tilt-x', `${-y * 2.5}deg`);
    event.currentTarget.style.setProperty('--north-tilt-y', `${x * 3}deg`);
  };

  const resetCardTilt = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--north-tilt-x', '0deg');
    event.currentTarget.style.setProperty('--north-tilt-y', '0deg');
  };

  const moveDestination = (offset: number) => {
    setActiveIndex((index) => (index + offset + northKashmirContent.destinations.length) % northKashmirContent.destinations.length);
  };

  return (
    <section id="north-kashmir" className="relative bg-[#f4efe5] text-[#173242]">
      <div ref={openingRef} className="relative min-h-svh overflow-hidden bg-[#9aa7a1]">
        <picture
          ref={openingImageRef}
          className={`absolute inset-0 z-0 block h-full w-full ${prefersReducedMotion ? 'transition-none' : 'transition-opacity duration-500'}`}
          style={{ opacity: prefersReducedMotion ? 1 : 0 }}
        >
          <source media="(max-width: 640px)" type="image/avif" srcSet="/north-kashmir/opening-mobile.avif" />
          <source media="(max-width: 640px)" type="image/webp" srcSet="/north-kashmir/opening-mobile.webp" />
          <source type="image/avif" srcSet="/north-kashmir/opening.avif" />
          <img className="h-full w-full object-cover" src="/north-kashmir/opening.webp" alt={northKashmirContent.openingPhoto.alt[locale]} fetchPriority="high" decoding="async" />
        </picture>
        <canvas
          ref={canvasRef}
          className={`pointer-events-none absolute inset-0 z-0 h-full w-full ${prefersReducedMotion ? 'transition-none' : 'transition-opacity duration-500'} ${sceneReady ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden="true"
        />
        <header className="relative z-10 mx-auto flex min-h-svh w-full max-w-7xl items-start px-5 pt-28 pb-28 sm:px-10 sm:pt-36 lg:px-16">
          <div className="max-w-3xl rounded-2xl bg-[#173242]/76 p-5 text-white shadow-2xl backdrop-blur-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#e5c895]">{northKashmirContent.eyebrow[locale]}</p>
            <h2 className="mt-3 font-serif text-4xl leading-[1.04] sm:text-6xl">{northKashmirContent.headline[locale]}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/90 sm:text-lg sm:leading-8">{northKashmirContent.intro[locale]}</p>
          </div>
        </header>
        <p className="absolute right-4 bottom-4 z-10 rounded-full bg-[#173242]/75 px-3 py-2 text-[10px] text-white sm:right-8 sm:bottom-6">
          {northKashmirContent.photoCreditLabel[locale]}{' '}
          <a href={northKashmirContent.openingPhoto.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {northKashmirContent.openingPhoto.photographer} · {northKashmirContent.licenseLabel[locale]}
          </a>
        </p>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#967b5c]">{northKashmirContent.eyebrow[locale]}</p>
            <h3 className="mt-2 font-serif text-3xl sm:text-4xl">{northKashmirContent.selectDestinationLabel[locale]}</h3>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label={northKashmirContent.previousLabel[locale]} onClick={() => moveDestination(-1)} className="grid size-11 place-items-center rounded-full border border-[#173242]/20 text-xl" aria-controls="north-kashmir-featured">←</button>
            <button type="button" aria-label={northKashmirContent.nextLabel[locale]} onClick={() => moveDestination(1)} className="grid size-11 place-items-center rounded-full border border-[#173242]/20 text-xl" aria-controls="north-kashmir-featured">→</button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-7">
          <article
            id="north-kashmir-featured"
            className="north-destination-card overflow-hidden rounded-[24px] border border-[#173242]/10 bg-white shadow-[0_24px_70px_rgba(23,50,66,0.12)]"
            onPointerDown={handleCardPointerDown}
            onPointerUp={handleCardPointerUp}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={resetCardTilt}
          >
            <div className="grid lg:min-h-[560px] lg:grid-cols-[1.1fr_.9fr]">
              <div className="relative h-[300px] overflow-hidden bg-[#d5d5c9] sm:h-[400px] lg:h-auto">
                <NorthKashmirPhoto key={activeDestination.slug} destination={activeDestination} locale={locale} loading="eager" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#102a36]/70 to-transparent" />
                <p className="absolute bottom-5 left-5 font-serif text-3xl text-white drop-shadow sm:bottom-7 sm:left-7 sm:text-4xl">{activeDestination.name[locale]}</p>
              </div>
              <div className="flex flex-col p-5 sm:p-8 lg:justify-center lg:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#967b5c]">{northKashmirContent.eyebrow[locale]}</p>
                <h4 className="mt-2 font-serif text-3xl">{activeDestination.name[locale]}</h4>
                <p className="mt-3 text-sm leading-6 text-slate-600">{activeDestination.oneLine[locale]}</p>
                <dl className="mt-6 grid gap-4 border-y border-slate-200 py-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-bold text-[#173242]">{northKashmirContent.bestMonthsLabel[locale]}</dt>
                    <dd className="mt-1 leading-5 text-slate-600">{activeDestination.bestMonths[locale]}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#173242]">{northKashmirContent.accessLabel[locale]}</dt>
                    <dd className="mt-1 leading-5 text-slate-600">{activeDestination.accessNotes[locale]}</dd>
                  </div>
                </dl>
                <Link href={`/contact/?destination=${activeDestination.slug}#trip-enquiry`} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#173242] px-6 py-3 text-sm font-bold text-white sm:w-fit">
                  {northKashmirContent.planTripLabel[locale]}
                </Link>
                <p className="mt-5 text-[11px] leading-5 text-slate-500">
                  {northKashmirContent.photoCreditLabel[locale]}{' '}
                  <a href={activeDestination.photo.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{activeDestination.photo.photographer}</a>
                  {' · '}
                  <a href={northKashmirContent.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{northKashmirContent.licenseLabel[locale]}</a>
                </p>
              </div>
            </div>
          </article>

          <div role="group" aria-label={northKashmirContent.selectDestinationLabel[locale]} className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {northKashmirContent.destinations.map((destination, index) => (
              index === activeIndex ? null : (
                <div key={destination.slug} className="min-w-64 flex-1 rounded-2xl border border-[#173242]/10 bg-white p-2 lg:min-w-0">
                  <button
                    type="button"
                    aria-pressed={false}
                    onClick={() => setActiveIndex(index)}
                    className="flex min-h-24 w-full items-center gap-3 rounded-xl p-2 text-left"
                  >
                    <span className="h-20 w-24 shrink-0 overflow-hidden rounded-lg">
                      <NorthKashmirPhoto destination={destination} locale={locale} loading="lazy" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-serif text-xl">{destination.name[locale]}</span>
                    <span className="mt-1 block text-[10px] text-slate-500">© {destination.photo.photographer} · {northKashmirContent.licenseLabel[locale]}</span>
                    </span>
                  </button>
                  <a href={destination.photo.sourceUrl} target="_blank" rel="noreferrer" className="ml-[6.5rem] block px-2 pb-2 text-[10px] text-slate-500 underline underline-offset-2">
                    {northKashmirContent.sourceLabel[locale]}
                  </a>
                </div>
              )
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
