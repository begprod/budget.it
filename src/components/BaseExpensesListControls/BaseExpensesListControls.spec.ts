import type { ComponentWrapperType } from '@/types';
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia, storeToRefs } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { useCalendarStore } from '@/stores';
import { routes } from '@/router';
import { setupMonthNavigation } from '@/helpers/monthNavigation/monthNavigation';
import BaseExpensesListControls from '@/components/BaseExpensesListControls/BaseExpensesListControls.vue';

type StartViewTransitionFn = NonNullable<Document['startViewTransition']>;
type MockViewTransition = ReturnType<StartViewTransitionFn>;

const createTestRouter = () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes,
  });

  setupMonthNavigation(router);

  return router;
};

describe('BaseExpensesListControls', () => {
  let pinia: ReturnType<typeof createPinia>;
  let calendarStore: ReturnType<typeof useCalendarStore>;
  let router: ReturnType<typeof createRouter>;
  let wrapper: ComponentWrapperType<typeof BaseExpensesListControls>;

  beforeEach(async () => {
    pinia = createPinia();
    setActivePinia(pinia);
    calendarStore = useCalendarStore();

    calendarStore.initCalendar();

    const currentIndex = calendarStore.months.findIndex((month) => month.isCurrent);

    calendarStore.currentMonthIndex = currentIndex;

    router = createTestRouter();

    await router.push({ name: 'home', params: { slug: calendarStore.months[currentIndex].id } });
    await router.isReady();

    wrapper = mount(BaseExpensesListControls, {
      global: {
        plugins: [pinia, router],
      },
    });
  });

  afterEach(() => {
    wrapper.unmount();
    document.documentElement.classList.remove('view-transitioning');
    delete document.documentElement.dataset.viewTransitionDirection;
    Reflect.deleteProperty(document, 'startViewTransition');
  });

  it('should show previous and next month names and disable next month button on current month', () => {
    const { getMonthByIndex, getPreviousMonthFromCurrent, getNextMonthFromCurrent } =
      storeToRefs(calendarStore);
    const nextMonthButton = wrapper.find('[data-test-id="next-month-button"]');
    const previousMonthButton = wrapper.find('[data-test-id="previous-month-button"]');

    expect(getMonthByIndex.value.isCurrent).toBe(true);
    expect(previousMonthButton.exists()).toBe(true);
    expect(previousMonthButton.attributes('disabled')).toBeUndefined();
    expect(previousMonthButton.text()).toBe(getPreviousMonthFromCurrent.value?.name);
    expect(nextMonthButton.exists()).toBe(true);
    expect(nextMonthButton.attributes('disabled')).toBeDefined();
    expect(nextMonthButton.text()).toBe(getNextMonthFromCurrent.value?.name);
  });

  it('should push previous month route and disable add expense button', async () => {
    const { getMonthByIndex, getPreviousMonthFromCurrent, getNextMonthFromCurrent } =
      storeToRefs(calendarStore);
    const targetMonth = getPreviousMonthFromCurrent.value;
    const previousMonthButton = wrapper.find('[data-test-id="previous-month-button"]');
    const nextMonthButton = wrapper.find('[data-test-id="next-month-button"]');

    await previousMonthButton.trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.name).toBe('home');
    expect(router.currentRoute.value.params.slug).toBe(targetMonth?.id);
    expect(getMonthByIndex.value.id).toBe(targetMonth?.id);

    const addExpenseButton = wrapper.find('[data-test-id="add-expense-button"]');

    expect(addExpenseButton.attributes('disabled')).toBeDefined();
    expect(previousMonthButton.text()).toBe(getPreviousMonthFromCurrent.value?.name);
    expect(nextMonthButton.attributes('disabled')).toBeUndefined();
    expect(nextMonthButton.text()).toBe(getNextMonthFromCurrent.value?.name);
  });

  it('should return to current month via next month button', async () => {
    const { getMonthByIndex } = storeToRefs(calendarStore);
    const previousMonthButton = wrapper.find('[data-test-id="previous-month-button"]');
    const nextMonthButton = wrapper.find('[data-test-id="next-month-button"]');

    await previousMonthButton.trigger('click');
    await flushPromises();
    await nextMonthButton.trigger('click');
    await flushPromises();

    expect(getMonthByIndex.value.isCurrent).toBe(true);
    expect(router.currentRoute.value.params.slug).toBe(getMonthByIndex.value.id);

    const addExpenseButton = wrapper.find('[data-test-id="add-expense-button"]');

    expect(addExpenseButton.attributes('disabled')).toBeUndefined();
  });

  it('should disable previous month button when oldest month is reached', async () => {
    const { getPreviousMonthFromCurrent, getNextMonthFromCurrent } = storeToRefs(calendarStore);
    const previousMonthButton = wrapper.find('[data-test-id="previous-month-button"]');
    const steps = calendarStore.months.length - 2;

    for (let i = 0; i < steps; i++) {
      await previousMonthButton.trigger('click');
      await flushPromises();
    }

    const updatedPreviousButton = wrapper.find('[data-test-id="previous-month-button"]');
    const nextMonthButton = wrapper.find('[data-test-id="next-month-button"]');

    expect(getPreviousMonthFromCurrent.value).toBeUndefined();
    expect(updatedPreviousButton.attributes('disabled')).toBe('');
    expect(updatedPreviousButton.text()).toBe('');
    expect(nextMonthButton.attributes('disabled')).toBeUndefined();
    expect(nextMonthButton.text()).toBe(getNextMonthFromCurrent.value?.name);
  });

  it('should safely render when next month is undefined without crashing', async () => {
    calendarStore.currentMonthIndex = 0;

    const nextMonthButton = wrapper.find('[data-test-id="next-month-button"]');

    await flushPromises();

    expect(nextMonthButton.exists()).toBe(true);
    expect(nextMonthButton.attributes('disabled')).toBeDefined();
    expect(nextMonthButton.text()).toBe('');
  });

  it('should pass correct direction prev and next to the shared handler with View Transitions', async () => {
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

    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: mock as unknown as StartViewTransitionFn,
    });

    const previousMonthButton = wrapper.find('[data-test-id="previous-month-button"]');

    await previousMonthButton.trigger('click');
    await flushPromises();

    const nextMonthButton = wrapper.find('[data-test-id="next-month-button"]');

    await nextMonthButton.trigger('click');
    await flushPromises();

    expect(directions).toEqual(['prev', 'next']);
    expect(calendarStore.getMonthByIndex.isCurrent).toBe(true);
    expect(document.documentElement.classList.contains('view-transitioning')).toBe(false);
    expect(document.documentElement.dataset.viewTransitionDirection).toBeUndefined();
  });

  it('should swallow expected NavigationFailure when month navigation is cancelled by guard', async () => {
    const initialFullPath = router.currentRoute.value.fullPath;

    router.beforeEach((to) => {
      if (to.name === 'home' && to.path !== initialFullPath) {
        return false;
      }

      return true;
    });

    const previousMonthButton = wrapper.find('[data-test-id="previous-month-button"]');

    await previousMonthButton.trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.fullPath).toBe(initialFullPath);
  });
});
