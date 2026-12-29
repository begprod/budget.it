import type { RouteLocationNormalized, Router } from 'vue-router';
import { isNavigationFailure, NavigationFailureType } from 'vue-router';
import { useCalendarStore } from '@/stores/calendar/calendar';
import type { IMonth } from '@/types';

export type MonthNavigationDirection = 'next' | 'prev';

const getSlugParam = (to: RouteLocationNormalized): string | undefined => {
  const param = to.params.slug;

  return Array.isArray(param) ? param[0] : param;
};

const monthSlugGuard = (to: RouteLocationNormalized) => {
  const calendarStore = useCalendarStore();

  calendarStore.ensureCalendar();

  if (to.name !== 'home') {
    return true;
  }

  const slug = getSlugParam(to);

  if (!slug) {
    const currentMonth = calendarStore.months.find((month) => month.isCurrent);

    return {
      name: 'home',
      params: { slug: currentMonth?.id },
      replace: true,
    };
  }

  const monthIndex = calendarStore.getMonthIndexById(slug);
  const month = calendarStore.months[monthIndex];

  if (monthIndex === -1 || !month || month.isFuture) {
    return { name: 'not-found', replace: true };
  }

  return true;
};

export const setupMonthNavigation = (router: Router): void => {
  router.beforeEach(monthSlugGuard);

  router.afterEach((to, _from, failure) => {
    if (failure || to.name !== 'home') {
      return;
    }

    const slug = getSlugParam(to);

    if (!slug) {
      return;
    }

    const calendarStore = useCalendarStore();
    const monthIndex = calendarStore.getMonthIndexById(slug);
    const month = calendarStore.months[monthIndex];

    if (monthIndex === -1 || !month || month.isFuture) {
      return;
    }

    calendarStore.setCurrentMonthIndex(monthIndex);
  });
};

let transitionGeneration = 0;

const cleanDocument = (generation: number) => {
  if (generation !== transitionGeneration) {
    return;
  }

  document.documentElement.classList.remove('view-transitioning');
  delete document.documentElement.dataset.viewTransitionDirection;
};

export const navigateToMonth = async (
  router: Router,
  monthId: IMonth['id'],
  direction?: MonthNavigationDirection,
): Promise<void> => {
  const to = { name: 'home', params: { slug: monthId } };

  const navigate = async (): Promise<void> => {
    const failure = await router.push(to);

    if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
      return;
    }

    if (isNavigationFailure(failure)) {
      throw failure;
    }
  };

  if (router.resolve(to).fullPath === router.currentRoute.value.fullPath) {
    return;
  }

  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') {
    return navigate();
  }

  transitionGeneration += 1;
  const generation = transitionGeneration;

  document.documentElement.classList.add('view-transitioning');

  if (direction) {
    document.documentElement.dataset.viewTransitionDirection = direction;
  } else {
    delete document.documentElement.dataset.viewTransitionDirection;
  }

  const transition = document.startViewTransition(navigate);

  transition.ready.catch(() => undefined);
  transition.finished.catch(() => undefined).finally(() => cleanDocument(generation));

  try {
    await transition.updateCallbackDone;
  } catch (error) {
    cleanDocument(generation);
    throw error;
  }
};
