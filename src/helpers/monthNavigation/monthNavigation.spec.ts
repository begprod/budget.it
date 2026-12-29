import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { createMemoryHistory, createRouter, isNavigationFailure, type Router } from 'vue-router';
import { navigateToMonth } from './monthNavigation';

type TransitionMocks = {
  updateCallbackDone: Promise<void>;
  ready: Promise<void>;
  finished: Promise<void>;
};

const createTestRouter = (): Router =>
  createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:slug?', name: 'home', component: { template: '<div />' } }],
  });

type StartViewTransitionFn = NonNullable<Document['startViewTransition']>;
type MockViewTransition = ReturnType<StartViewTransitionFn>;

const setStartViewTransitionMock = (impl?: StartViewTransitionFn) => {
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    writable: true,
    value: impl,
  });
};

const flushMicrotasks = () => new Promise((resolve) => setTimeout(resolve, 0));

const cleanDomState = () => {
  document.documentElement.classList.remove('view-transitioning');
  delete document.documentElement.dataset.viewTransitionDirection;
};

describe('navigateToMonth', () => {
  beforeEach(() => {
    cleanDomState();
  });

  afterEach(() => {
    cleanDomState();
    Reflect.deleteProperty(document, 'startViewTransition');
  });

  it('should fallback to plain router.push when View Transitions API is unsupported', async () => {
    setStartViewTransitionMock(undefined);
    const router = createTestRouter();

    await router.push('/122026');
    await navigateToMonth(router, '112026', 'prev');

    expect(router.currentRoute.value.fullPath).toBe('/112026');
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
  });

  it('should keep view-transitioning until finished resolves and then clean document', async () => {
    const router = createTestRouter();
    await router.push('/122026');

    const finishedResolvers: Array<() => void> = [];
    let classDuringTransition = false;
    let directionDuringTransition: string | undefined;

    const mock = vi.fn((callback: () => Promise<unknown>) => {
      classDuringTransition = document.documentElement.classList.contains('view-transitioning');
      directionDuringTransition = document.documentElement.dataset.viewTransitionDirection;

      const finishedPromise = new Promise<void>((resolve) => {
        finishedResolvers.push(resolve);
      });
      const updateCallbackDone = Promise.resolve(callback()).then(() => undefined);

      return {
        updateCallbackDone,
        ready: updateCallbackDone,
        finished: finishedPromise,
        skipTransition: () => undefined,
      } as unknown as MockViewTransition;
    });

    setStartViewTransitionMock(mock);

    const pending = navigateToMonth(router, '112026', 'next');
    await pending;
    await flushMicrotasks();

    expect(mock).toHaveBeenCalledTimes(1);
    expect(classDuringTransition).toBe(true);
    expect(directionDuringTransition).toBe('next');
    expect(router.currentRoute.value.fullPath).toBe('/112026');
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(true);

    finishedResolvers[0]();
    await flushMicrotasks();

    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
    expect(document.documentElement.dataset.viewTransitionDirection).toBeUndefined();
  });

  it('should reset direction on each call when next call has no direction', async () => {
    const router = createTestRouter();
    await router.push('/122026');

    const directions: Array<string | undefined> = [];
    const mock = vi.fn((callback: () => Promise<unknown>) => {
      directions.push(document.documentElement.dataset.viewTransitionDirection);

      const updateCallbackDone = Promise.resolve(callback()).then(() => undefined);

      return {
        updateCallbackDone,
        ready: updateCallbackDone,
        finished: updateCallbackDone,
        skipTransition: () => undefined,
      } as unknown as MockViewTransition;
    });

    setStartViewTransitionMock(mock);

    await navigateToMonth(router, '112026', 'next');
    await flushMicrotasks();
    await navigateToMonth(router, '102026');
    await flushMicrotasks();

    expect(directions).toEqual(['next', undefined]);
    expect(document.documentElement.dataset.viewTransitionDirection).toBeUndefined();
  });

  it('should not let an older overlapping transition clean up a newer active one', async () => {
    const router = createTestRouter();
    await router.push('/122026');

    const finishedResolvers: Array<() => void> = [];
    const mock = vi.fn((callback: () => Promise<unknown>) => {
      const finishedPromise = new Promise<void>((resolve) => {
        finishedResolvers.push(resolve);
      });

      const updateCallbackDone = Promise.resolve(callback()).then(() => undefined);

      return {
        updateCallbackDone,
        ready: updateCallbackDone,
        finished: finishedPromise,
        skipTransition: () => undefined,
      } as unknown as MockViewTransition;
    });

    setStartViewTransitionMock(mock);

    await navigateToMonth(router, '112026', 'next');
    await flushMicrotasks();
    await navigateToMonth(router, '102026', 'prev');
    await flushMicrotasks();

    expect(document.documentElement.dataset.viewTransitionDirection).toBe('prev');
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(true);

    finishedResolvers[0]();
    await flushMicrotasks();

    expect(document.documentElement.dataset.viewTransitionDirection).toBe('prev');
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(true);

    finishedResolvers[1]();
    await flushMicrotasks();

    expect(document.documentElement.dataset.viewTransitionDirection).toBeUndefined();
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
  });

  it('should propagate NavigationFailure and clean up classes', async () => {
    const router = createTestRouter();
    await router.push('/122026');

    router.beforeEach((to) => {
      if (to.path === '/112026') {
        return false;
      }

      return true;
    });

    const mock = vi.fn(
      (callback: () => Promise<unknown>): TransitionMocks & Record<string, unknown> => {
        const updateCallbackDone = Promise.resolve()
          .then(callback)
          .then(() => undefined);

        return {
          updateCallbackDone,
          ready: updateCallbackDone,
          finished: updateCallbackDone,
          skipTransition: () => undefined,
        };
      },
    );

    setStartViewTransitionMock(mock as unknown as StartViewTransitionFn);

    const caught = await navigateToMonth(router, '112026', 'next').catch((error: unknown) => error);
    await flushMicrotasks();

    expect(isNavigationFailure(caught)).toBe(true);
    expect(router.currentRoute.value.fullPath).toBe('/122026');
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
    expect(document.documentElement.dataset.viewTransitionDirection).toBeUndefined();
  });

  it('should propagate unexpected router errors and clean up classes', async () => {
    const router = createTestRouter();
    await router.push('/122026');

    const boom = new Error('router exploded');

    router.beforeEach(() => {
      throw boom;
    });

    const mock = vi.fn((callback: () => Promise<unknown>) => {
      const updateCallbackDone = Promise.resolve()
        .then(callback)
        .then(() => undefined);

      return {
        updateCallbackDone,
        ready: updateCallbackDone.catch(() => undefined),
        finished: updateCallbackDone.catch(() => undefined),
        skipTransition: () => undefined,
      } as unknown as MockViewTransition;
    });

    setStartViewTransitionMock(mock);

    await expect(navigateToMonth(router, '112026', 'prev')).rejects.toBe(boom);
    await flushMicrotasks();

    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
    expect(document.documentElement.dataset.viewTransitionDirection).toBeUndefined();
  });

  it('should tolerate rejected ready promise (skipped transition) when navigation succeeds', async () => {
    const router = createTestRouter();
    await router.push('/122026');

    const mock = vi.fn((callback: () => Promise<unknown>) => {
      const updateCallbackDone = Promise.resolve(callback()).then(() => undefined);

      return {
        updateCallbackDone,
        ready: Promise.reject(new Error('skipped')),
        finished: updateCallbackDone,
        skipTransition: () => undefined,
      } as unknown as MockViewTransition;
    });

    setStartViewTransitionMock(mock);

    await navigateToMonth(router, '112026');
    await flushMicrotasks();

    expect(router.currentRoute.value.fullPath).toBe('/112026');
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
  });

  it('should skip view transition when navigating to the same route', async () => {
    const router = createTestRouter();
    await router.push('/122026');
    const mock = vi.fn();
    setStartViewTransitionMock(mock);

    await navigateToMonth(router, '122026');

    expect(mock).not.toHaveBeenCalled();
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
  });
});
