'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const stopKeys = ['opening', 'srinagar', 'gulmarg', 'pahalgam', 'sonamarg'] as const;
const seasonKeys = ['spring', 'summer', 'autumn', 'winter'] as const;
type SeasonKey = (typeof seasonKeys)[number];

const stopPositions = [
  new THREE.Vector3(0, 1.4, 21),
  new THREE.Vector3(-8, 0.8, 11),
  new THREE.Vector3(8, 1, 1),
  new THREE.Vector3(-7, 0.8, -9),
  new THREE.Vector3(0, 2, -20),
];

const seasonValues: Record<SeasonKey, number> = {
  spring: 0,
  summer: 1,
  autumn: 2,
  winter: 3,
};

const photoVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const photoFragmentShader = `
  uniform sampler2D uPhotoA;
  uniform sampler2D uPhotoB;
  uniform sampler2D uDepthA;
  uniform sampler2D uDepthB;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uPhotoAspect;
  uniform float uDepthStrength;
  uniform float uMix;
  uniform float uScroll;
  uniform float uUseMist;
  uniform float uSeason;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, float imageAspect) {
    float screenAspect = uResolution.x / uResolution.y;
    vec2 crop = vec2(1.0);
    if (imageAspect > screenAspect) {
      crop.x = screenAspect / imageAspect;
    } else {
      crop.y = imageAspect / screenAspect;
    }
    return (uv - 0.5) * crop + 0.5;
  }

  float grain(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec3 gradeSeason(vec3 color) {
    if (uSeason < 0.5) {
      return mix(color, color * vec3(1.04, 0.98, 1.02), 0.24);
    }
    if (uSeason < 1.5) {
      return mix(color, color * vec3(1.02, 1.03, 0.98), 0.18);
    }
    if (uSeason < 2.5) {
      return mix(color, color * vec3(1.12, 0.96, 0.81), 0.3);
    }
    float luminance = dot(color, vec3(0.299, 0.587, 0.114));
    return mix(vec3(luminance), color * vec3(0.89, 0.97, 1.08), 0.74);
  }

  void main() {
    vec2 uvA = coverUv(vUv, uPhotoAspect);
    vec2 uvB = uvA;
    vec2 pointerShift = uPointer * vec2(0.65, -0.45);
    vec2 scrollShift = vec2(uScroll * 0.24, -uScroll * 0.12);
    float depthA = texture2D(uDepthA, uvA).r;
    float depthB = texture2D(uDepthB, uvB).r;
    uvA += (pointerShift + scrollShift) * (depthA - 0.5) * uDepthStrength;
    uvB += (pointerShift + scrollShift) * (depthB - 0.5) * uDepthStrength;

    vec3 photoA = texture2D(uPhotoA, uvA).rgb;
    vec3 photoB = texture2D(uPhotoB, uvB).rgb;
    float blend = uMix;
    float mist = 0.0;
    if (uUseMist > 0.5) {
      float pattern = grain(floor(vUv * vec2(34.0, 20.0)));
      float edge = 0.12;
      float threshold = 0.5 + (pattern - 0.5) * 0.34;
      blend = smoothstep(threshold - edge, threshold + edge, uMix);
      mist = (1.0 - smoothstep(0.0, edge * 1.5, abs(uMix - threshold))) * 0.22;
    }

    vec3 color = mix(photoA, photoB, blend);
    float waterMask = 1.0 - smoothstep(0.12, 0.28, vUv.y);
    vec2 reflectionUvA = coverUv(vUv, uPhotoAspect);
    vec2 reflectionUvB = reflectionUvA;
    reflectionUvA.y = 0.56 - reflectionUvA.y;
    reflectionUvB.y = 0.56 - reflectionUvB.y;
    float ripple = sin(vUv.x * 105.0 + vUv.y * 48.0) * 0.0025;
    reflectionUvA.x += ripple;
    reflectionUvB.x += ripple;
    vec3 reflectionA = texture2D(uPhotoA, reflectionUvA).rgb;
    vec3 reflectionB = texture2D(uPhotoB, reflectionUvB).rgb;
    vec3 reflection = mix(reflectionA, reflectionB, blend) * vec3(0.58, 0.72, 0.78);
    color = mix(color, reflection, waterMask * 0.68);
    color = mix(color, vec3(0.72, 0.82, 0.84), waterMask * 0.09);
    color = mix(color, vec3(0.78, 0.84, 0.85), mist);
    color = gradeSeason(color);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Shows the scroll-driven Kashmir photo journey. */
export function KashmirJourney(props: { siteName: string }) {
  const t = useTranslations('JourneyPage');
  const sceneRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const photoMaterialRef = useRef<THREE.ShaderMaterial | null>(null);
  const drawFrameRef = useRef<(() => void) | null>(null);
  const seasonRef = useRef<SeasonKey>('spring');
  const [sceneReady, setSceneReady] = useState(false);
  const [activeStop, setActiveStop] = useState(0);
  const [season, setSeason] = useState<SeasonKey>('spring');

  useEffect(() => {
    const container = sceneRef.current;
    const scrollRoot = scrollRef.current;
    if (!container || !scrollRoot) {
      return;
    }

    const isMobile = window.matchMedia('(max-width: 640px)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile });
    } catch {
      const updateFallbackStop = () => {
        setActiveStop(Math.min(stopKeys.length - 1, Math.floor(scrollRoot.scrollTop / scrollRoot.clientHeight)));
      };
      scrollRoot.addEventListener('scroll', updateFallbackStop, { passive: true });
      setSceneReady(true);
      return () => scrollRoot.removeEventListener('scroll', updateFallbackStop);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;
    container.append(renderer.domElement);

    const photoScene = new THREE.Scene();
    const photoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    photoCamera.position.z = 1;
    const routeScene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
    const routeCurve = new THREE.CatmullRomCurve3(stopPositions, false, 'catmullrom', 0.45);

    const fallbackPixel = new THREE.DataTexture(
      new Uint8Array([128, 128, 128, 255]),
      1,
      1,
      THREE.RGBAFormat,
    );
    fallbackPixel.needsUpdate = true;
    const photoTextures: THREE.Texture[] = stopKeys.map(() => fallbackPixel);
    const depthTextures: THREE.Texture[] = stopKeys.map(() => fallbackPixel);
    const requestedStops = new Set<number>();
    const textureLoader = new THREE.TextureLoader();
    let disposed = false;
    let selectedPair = -1;
    let targetProgress = 0;
    let progress = 0;
    let pointerX = 0;
    let pointerY = 0;
    let animationFrame = 0;

    const photoMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPhotoA: { value: fallbackPixel },
        uPhotoB: { value: fallbackPixel },
        uDepthA: { value: fallbackPixel },
        uDepthB: { value: fallbackPixel },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uPointer: { value: new THREE.Vector2() },
        uPhotoAspect: { value: isMobile ? 960 / 1600 : 16 / 9 },
        uDepthStrength: { value: isMobile || reducedMotion ? 0 : 0.048 },
        uMix: { value: 0 },
        uScroll: { value: 0 },
        uUseMist: { value: isMobile || reducedMotion ? 0 : 1 },
        uSeason: { value: seasonValues[seasonRef.current] },
      },
      vertexShader: photoVertexShader,
      fragmentShader: photoFragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    photoMaterialRef.current = photoMaterial;
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), photoMaterial);
    photoScene.add(photoPlane);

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
    const markerHaloGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const markerHaloMaterial = new THREE.MeshBasicMaterial({
      color: '#f0d6a1',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    const markerRingGeometry = new THREE.TorusGeometry(0.19, 0.012, 6, 28);
    const markerRingMaterial = new THREE.MeshBasicMaterial({ color: '#f0d6a1', transparent: true, opacity: 0.85 });
    for (const position of stopPositions) {
      const marker = new THREE.Group();
      const halo = new THREE.Mesh(markerHaloGeometry, markerHaloMaterial);
      const core = new THREE.Mesh(markerGeometry, markerMaterial);
      const ring = new THREE.Mesh(markerRingGeometry, markerRingMaterial);
      ring.rotation.x = Math.PI / 2;
      marker.add(halo, core, ring);
      marker.position.copy(position);
      routeScene.add(marker);
    }

    const uniforms = photoMaterial.uniforms as Record<string, THREE.IUniform>;
    const applyPhotoPair = (pair: number) => {
      const firstIndex = Math.max(0, Math.min(stopKeys.length - 2, pair));
      uniforms['uPhotoA']!.value = photoTextures[firstIndex] ?? fallbackPixel;
      uniforms['uPhotoB']!.value = photoTextures[firstIndex + 1] ?? fallbackPixel;
      uniforms['uDepthA']!.value = depthTextures[firstIndex] ?? fallbackPixel;
      uniforms['uDepthB']!.value = depthTextures[firstIndex + 1] ?? fallbackPixel;
    };

    const preloadStop = (index: number) => {
      const stopName = stopKeys[index];
      if (!stopName || requestedStops.has(index)) {
        return;
      }
      requestedStops.add(index);
      const photoPath = `/destinations/${stopName}${isMobile ? '-mobile' : ''}.webp`;
      textureLoader.load(
        photoPath,
        (texture) => {
          if (disposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          photoTextures[index] = texture;
          if (index === 0) {
            setSceneReady(true);
          }
          if (selectedPair === index || selectedPair + 1 === index) {
            applyPhotoPair(selectedPair);
            drawFrameRef.current?.();
          }
        },
        undefined,
        () => {
          if (index === 0) {
            setSceneReady(true);
          }
        },
      );

      if (!isMobile && !reducedMotion) {
        textureLoader.load(`/destinations/${stopName}-depth.jpg`, (texture) => {
          if (disposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.NoColorSpace;
          depthTextures[index] = texture;
          if (selectedPair === index || selectedPair + 1 === index) {
            applyPhotoPair(selectedPair);
            drawFrameRef.current?.();
          }
        });
      }
    };

    const drawFrame = () => {
      if (disposed) {
        return;
      }
      if (!reducedMotion) {
        progress += (targetProgress - progress) * 0.075;
        if (Math.abs(targetProgress - progress) < 0.0005) {
          progress = targetProgress;
        }
      }

      const segment = progress * (stopKeys.length - 1);
      const pair = Math.min(stopKeys.length - 2, Math.floor(segment));
      const mix = THREE.MathUtils.clamp(segment - pair, 0, 1);
      if (pair !== selectedPair) {
        selectedPair = pair;
        preloadStop(pair);
        preloadStop(pair + 1);
        applyPhotoPair(pair);
      }

      uniforms['uMix']!.value = mix;
      uniforms['uScroll']!.value = progress;
      uniforms['uPointer']!.value.set(pointerX, pointerY);
      uniforms['uSeason']!.value = seasonValues[seasonRef.current];

      const position = routeCurve.getPointAt(progress);
      const ahead = routeCurve.getPointAt(Math.min(progress + 0.025, 1));
      camera.position.copy(position).add(new THREE.Vector3(0, 4.8, 7.5));
      camera.lookAt(ahead.x, ahead.y + 0.5, ahead.z);

      renderer.clear();
      renderer.render(photoScene, photoCamera);
      renderer.clearDepth();
      renderer.render(routeScene, camera);
      if (!reducedMotion && Math.abs(targetProgress - progress) > 0.0005) {
        animationFrame = window.requestAnimationFrame(drawFrame);
      } else {
        animationFrame = 0;
      }
    };
    drawFrameRef.current = drawFrame;

    const onScroll = () => {
      const routeScrollLength = scrollRoot.clientHeight * (stopKeys.length - 1);
      const nextProgress = routeScrollLength > 0 ? scrollRoot.scrollTop / routeScrollLength : 0;
      targetProgress = THREE.MathUtils.clamp(nextProgress, 0, 1);
      setActiveStop(Math.min(stopKeys.length - 1, Math.floor(scrollRoot.scrollTop / scrollRoot.clientHeight)));
      if (reducedMotion) {
        progress = targetProgress;
        drawFrame();
      } else {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = window.requestAnimationFrame(drawFrame);
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (isMobile || reducedMotion) {
        return;
      }
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = 1 - (event.clientY / window.innerHeight) * 2;
      uniforms['uPointer']!.value.set(pointerX, pointerY);
      drawFrame();
    };
    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      uniforms['uResolution']!.value.set(window.innerWidth, window.innerHeight);
      drawFrame();
    };

    scrollRoot.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    preloadStop(0);
    preloadStop(1);
    drawFrame();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      scrollRoot.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      drawFrameRef.current = null;
      photoMaterialRef.current = null;
      for (const texture of new Set([...photoTextures, ...depthTextures])) {
        if (texture !== fallbackPixel) {
          texture.dispose();
        }
      }
      fallbackPixel.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      photoMaterial.dispose();
      photoPlane.geometry.dispose();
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
    };
  }, []);

  const selectSeason = (nextSeason: SeasonKey) => {
    seasonRef.current = nextSeason;
    setSeason(nextSeason);
    const material = photoMaterialRef.current;
    if (material) {
      (material.uniforms as Record<string, THREE.IUniform>)['uSeason']!.value = seasonValues[nextSeason];
    }
    drawFrameRef.current?.();
  };

  return (
    <>
      <div ref={sceneRef} className="journey-scene fixed inset-0 z-[60]" aria-hidden="true">
        <div className="journey-fallback absolute inset-0">
          <picture className="journey-fallback-photo">
            <source media="(max-width: 640px)" srcSet={`/destinations/${stopKeys[activeStop]}-mobile.webp`} />
            <img src={`/destinations/${stopKeys[activeStop]}.webp`} alt="" />
          </picture>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="journey-scroll fixed inset-0 z-[61] overflow-y-auto overscroll-contain text-[#f7f6f0]"
        aria-label={t('scroll_region_label')}
        tabIndex={0}
      >
        <header className="pointer-events-none fixed inset-x-0 top-0 z-[63] flex items-start justify-between gap-4 px-5 py-4 sm:px-10 sm:py-7">
          <a className="pointer-events-auto pt-2 font-serif text-lg tracking-wide text-white drop-shadow-md" href="#opening">
            {props.siteName}
          </a>
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <div className="flex gap-0.5 rounded-full border border-white/30 bg-[#172e3b]/45 p-1 shadow-lg backdrop-blur-md" aria-label={t('season_label')}>
              {seasonKeys.map((seasonKey) => (
                <button
                  key={seasonKey}
                  type="button"
                  aria-pressed={season === seasonKey}
                  onClick={() => selectSeason(seasonKey)}
                  className={`rounded-full px-2.5 py-2 text-[9px] font-bold uppercase tracking-[0.12em] transition sm:px-3 sm:text-[10px] ${
                    season === seasonKey ? 'bg-[#f3eee3] text-[#193442]' : 'text-white/80 hover:bg-white/15'
                  }`}
                >
                  {t(`seasons.${seasonKey}`)}
                </button>
              ))}
            </div>
            <span className="hidden pr-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-white/75 drop-shadow sm:block">
              {t('route_label')}
            </span>
          </div>
        </header>

        <div className={`season-particles season-particles--${season} pointer-events-none fixed inset-0 z-[62]`} aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => <span key={index} />)}
        </div>

        <div className="pointer-events-none fixed inset-x-0 top-1/2 z-[62] mx-auto max-w-7xl -translate-y-1/2 px-5 sm:px-10">
          <div className="ml-auto max-w-[430px] rounded-[2px] border-l border-[#e2c18c]/70 bg-[#173242]/67 px-6 py-5 shadow-[0_20px_70px_rgba(9,24,32,0.2)] backdrop-blur-md sm:px-8 sm:py-7">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#e5c895]">
              {t('checkpoint_label', { number: String(activeStop + 1).padStart(2, '0') })}
            </p>
            <h1 className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">
              {t(`stops.${stopKeys[activeStop] ?? 'opening'}.name`)}
            </h1>
            <p className="mt-3 text-sm leading-6 text-white/85">
              {t(`stops.${stopKeys[activeStop] ?? 'opening'}.copy`)}
            </p>
            <div className="mt-4">
              <p className="text-xs leading-5 text-white/75">
                <span className="font-semibold text-[#e5c895]">{t('best_season_label')}: </span>
                {t(`stops.${stopKeys[activeStop] ?? 'opening'}.best_season`)}
              </p>
              <a
                href="#trip-enquiry"
                className="pointer-events-auto mt-4 inline-flex rounded-full border border-white/60 bg-[#f3eee3]/90 px-4 py-2.5 text-xs font-bold tracking-wide text-[#193442] shadow-lg backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {t('plan_trip')}
              </a>
            </div>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/60">
              {t('scroll_hint')}
            </p>
          </div>
        </div>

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
                {index === stopKeys.length - 1 && (
                  <a
                    href="#trip-enquiry"
                    className="pointer-events-auto rounded-full border border-white/60 bg-[#f3eee3]/90 px-5 py-3 text-xs font-bold tracking-wide text-[#193442] shadow-lg backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    {t('plan_trip')}
                  </a>
                )}
              </div>
            </section>
          ))}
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
