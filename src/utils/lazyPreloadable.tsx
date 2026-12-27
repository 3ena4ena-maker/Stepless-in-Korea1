import React from 'react';

export interface PreloadableComponent<P extends object> extends React.FC<P> {
  preload: () => Promise<void>;
}

/**
 * Wraps a dynamic import in a preloadable React component.
 * - Keeps initial Home bundle split (0 bytes downloaded until needed or preloaded).
 * - Once `.preload()` resolves, renders `<ResolvedComponent />` synchronously on the very
 *   first React render pass without throwing a `<Suspense>` promise or flashing a spinner.
 */
export function lazyPreloadable<P extends object>(
  factory: () => Promise<{ default: React.ComponentType<P> }>
): PreloadableComponent<P> {
  let ResolvedComponent: React.ComponentType<P> | null = null;
  let loadPromise: Promise<{ default: React.ComponentType<P> }> | null = null;

  const load = (): Promise<{ default: React.ComponentType<P> }> => {
    if (!loadPromise) {
      loadPromise = factory()
        .then((mod) => {
          ResolvedComponent = mod.default;
          return mod;
        })
        .catch((err) => {
          loadPromise = null;
          throw err;
        });
    }
    return loadPromise;
  };

  const LazyFallback = React.lazy(load);

  const Wrapper: PreloadableComponent<P> = (props: P) => {
    if (ResolvedComponent) {
      return <ResolvedComponent {...props} />;
    }
    const FallbackComp = LazyFallback as unknown as React.ComponentType<P>;
    return <FallbackComp {...props} />;
  };

  Wrapper.preload = async () => {
    await load();
  };

  return Wrapper;
}
