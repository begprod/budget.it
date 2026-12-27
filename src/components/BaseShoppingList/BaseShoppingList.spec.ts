import type { ComponentWrapperType } from '@/types';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import BaseShoppingList from '@/components/BaseShoppingList/BaseShoppingList.vue';
import BaseShoppingListControls from '@/components/BaseShoppingListControls/BaseShoppingListControls.vue';
import BaseShoppingListItem from '@/components/BaseShoppingListItem/BaseShoppingListItem.vue';
import BaseEmptyListMessage from '@/components/ui/BaseEmptyListMessage/BaseEmptyListMessage.vue';
import { useShoppingListStore } from '@/stores';

describe('BaseShoppingList', () => {
  const pinia = createPinia();

  setActivePinia(pinia);

  const shoppingListStore = useShoppingListStore();
  const { shoppingItems, addItem } = shoppingListStore;

  let wrapper: ComponentWrapperType<typeof BaseShoppingList>;

  const createComponent = () => {
    wrapper = mount(BaseShoppingList);
  };

  beforeEach(() => {
    createComponent();
  });

  afterEach(() => {
    wrapper.unmount();
  });

  it('should render controls', () => {
    expect(wrapper.findComponent(BaseShoppingListControls).exists()).toBe(true);
  });

  it('should render only BaseEmptyListMessage component if no list items', () => {
    expect(wrapper.findComponent(BaseShoppingListItem).exists()).toBe(false);
    expect(wrapper.findComponent(BaseEmptyListMessage).exists()).toBe(true);
  });

  it('should render only BaseShoppingListItem component if has list items', async () => {
    addItem('test item');

    await nextTick();

    expect(wrapper.findComponent(BaseShoppingListItem).exists()).toBe(true);
    expect(wrapper.findComponent(BaseEmptyListMessage).exists()).toBe(false);
  });

  it('should sync local state list with store state list', () => {
    const input = wrapper.find('#shopping-item-name-input');

    input.setValue('new item');
    input.trigger('submit');
    input.setValue('new item 2');
    input.trigger('submit');

    expect(shoppingItems.length).toBe(3);
    expect(wrapper.vm.listItems.length).toBe(3);
  });

  it('should have grip element for drag n drop', () => {
    const el = wrapper.find('[data-test-id="shopping-item-grip"');

    expect(el.exists()).toBe(true);
  });
});

describe('BaseShoppingList clear checked button', () => {
  let wrapper: ComponentWrapperType<typeof BaseShoppingList>;
  let shoppingListStore: ReturnType<typeof useShoppingListStore>;

  const getClearButton = () => wrapper.get('[data-test-id="clear-checked-button"]');

  beforeEach(() => {
    localStorage.removeItem('budget.it:shopping-tems');
    setActivePinia(createPinia());
    shoppingListStore = useShoppingListStore();
    wrapper = mount(BaseShoppingList);
  });

  afterEach(() => {
    wrapper.unmount();
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.removeItem('budget.it:shopping-tems');
  });

  it('should show button with count only when there are checked items', async () => {
    expect(wrapper.find('[data-test-id="clear-checked-button"]').exists()).toBe(false);

    shoppingListStore.addItem('milk');
    shoppingListStore.addItem('bread');
    shoppingListStore.addItem('eggs');
    shoppingListStore.markItemIsDone(shoppingListStore.shoppingItems[0].id, true);
    shoppingListStore.markItemIsDone(shoppingListStore.shoppingItems[1].id, true);
    await nextTick();

    expect(getClearButton().text()).toContain('Delete checked (2)');
  });

  it('should delete checked items only on second click', async () => {
    shoppingListStore.addItem('milk');
    shoppingListStore.addItem('bread');
    shoppingListStore.addItem('eggs');
    const [eggs, bread, milk] = shoppingListStore.shoppingItems;
    shoppingListStore.markItemIsDone(milk.id, true);
    shoppingListStore.markItemIsDone(eggs.id, true);
    await nextTick();

    await getClearButton().trigger('click');

    expect(shoppingListStore.shoppingItems.length).toBe(3);
    expect(getClearButton().classes()).toContain('shopping-list-clear__button_confirming');
    expect(getClearButton().text()).toContain('Tap again to delete (2)');

    await getClearButton().trigger('click');
    await nextTick();

    expect(shoppingListStore.shoppingItems.map((item) => item.id)).toEqual([bread.id]);
    expect(wrapper.vm.listItems.map((item) => item.id)).toEqual([bread.id]);
    expect(wrapper.find('[data-test-id="clear-checked-button"]').exists()).toBe(false);
  });

  it('should reset confirmation after 5 seconds without deleting items', async () => {
    shoppingListStore.addItem('milk');
    shoppingListStore.markItemIsDone(shoppingListStore.shoppingItems[0].id, true);
    await nextTick();

    vi.useFakeTimers();

    await getClearButton().trigger('click');
    expect(getClearButton().classes()).toContain('shopping-list-clear__button_confirming');

    vi.advanceTimersByTime(4999);
    await nextTick();
    expect(getClearButton().classes()).toContain('shopping-list-clear__button_confirming');

    vi.advanceTimersByTime(1);
    await nextTick();

    expect(getClearButton().classes()).not.toContain('shopping-list-clear__button_confirming');
    expect(getClearButton().text()).toContain('Delete checked (1)');

    // Clicking after timeout must arm again, not delete
    await getClearButton().trigger('click');

    expect(getClearButton().classes()).toContain('shopping-list-clear__button_confirming');
    expect(getClearButton().text()).toContain('Tap again to delete (1)');
    expect(shoppingListStore.shoppingItems.length).toBe(1);
  });

  it('should clear confirmation timer on unmount', async () => {
    shoppingListStore.addItem('milk');
    shoppingListStore.markItemIsDone(shoppingListStore.shoppingItems[0].id, true);
    await nextTick();

    vi.useFakeTimers();

    await getClearButton().trigger('click');
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');

    wrapper.unmount();

    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(5000);
  });

  it('should hide button when all items are unchecked', async () => {
    shoppingListStore.addItem('milk');
    shoppingListStore.addItem('bread');
    const [bread, milk] = shoppingListStore.shoppingItems;
    shoppingListStore.markItemIsDone(milk.id, true);
    shoppingListStore.markItemIsDone(bread.id, true);
    await nextTick();

    expect(getClearButton().text()).toContain('Delete checked (2)');

    shoppingListStore.markItemIsDone(milk.id, false);
    shoppingListStore.markItemIsDone(bread.id, false);
    await nextTick();

    expect(wrapper.find('[data-test-id="clear-checked-button"]').exists()).toBe(false);
  });

  it('should reset confirmation when checked items change', async () => {
    shoppingListStore.addItem('milk');
    shoppingListStore.addItem('bread');
    const [bread, milk] = shoppingListStore.shoppingItems;
    shoppingListStore.markItemIsDone(milk.id, true);
    await nextTick();

    await getClearButton().trigger('click');
    expect(getClearButton().text()).toContain('Tap again to delete (1)');

    shoppingListStore.markItemIsDone(bread.id, true);
    await nextTick();

    expect(getClearButton().classes()).not.toContain('shopping-list-clear__button_confirming');
    expect(getClearButton().text()).toContain('Delete checked (2)');
  });
});
