<template>
  <BaseShoppingListControls />

  <div v-if="shoppingItems.length > 0" class="shopping-list" ref="parentRef">
    <BaseShoppingListItem
      v-for="item in shoppingItems"
      :key="item.id"
      :item="item"
      :style="{
        boxShadow: `0 2px 2px 0 ${colors[Math.floor(Math.random() * colors.length)]}`,
      }"
      @check="check"
      @remove="remove"
    />
  </div>

  <div v-if="checkedItemsCount > 0" class="shopping-list-clear">
    <BaseButton
      class="shopping-list-clear__button"
      :class="{ 'shopping-list-clear__button_confirming': isClearConfirming }"
      data-test-id="clear-checked-button"
      @click="handleClearCheckedClick"
    >
      <template #leftIcon>
        <Trash2 class="icon icon_md" />
      </template>
      <template #text>
        {{
          isClearConfirming
            ? `Tap again to delete (${checkedItemsCount})`
            : `Delete checked (${checkedItemsCount})`
        }}
      </template>
    </BaseButton>
  </div>

  <BaseEmptyListMessage v-if="!shoppingItems.length">
    <template #icon>
      <PackageSearch class="icon icon_sm" />
    </template>
    <template #message> No items in the list </template>
  </BaseEmptyListMessage>
</template>

<script setup lang="ts">
import type { IShoppingItem } from '@/types';
import { computed, onUnmounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useDragAndDrop, dragAndDrop } from '@formkit/drag-and-drop/vue';
import { PackageSearch, Trash2 } from 'lucide-vue-next';
import BaseShoppingListControls from '@/components/BaseShoppingListControls/BaseShoppingListControls.vue';
import BaseShoppingListItem from '@/components/BaseShoppingListItem/BaseShoppingListItem.vue';
import BaseButton from '@/components/ui/controls/BaseButton/BaseButton.vue';
import BaseEmptyListMessage from '@/components/ui/BaseEmptyListMessage/BaseEmptyListMessage.vue';
import { useShoppingListStore } from '@/stores';

const CLEAR_CONFIRM_TIMEOUT = 5000;

const shoppingListStore = useShoppingListStore();

const { shoppingItems } = storeToRefs(shoppingListStore);
const { markItemIsDone } = shoppingListStore;

const colors = [
  '#b8b8ff50',
  '#ffd8be50',
  '#f7aef850',
  '#8093f150',
  '#efa7a750',
  '#ff69eb50',
  '#79addc50',
  '#9ad7f550',
  '#5aa9e650',
  '#c2a5d150',
];

const [parentRef, listItems] = useDragAndDrop(shoppingItems.value);

dragAndDrop({
  parent: parentRef,
  values: listItems,
  dragHandle: '.shopping-item__grip',
});

watch(
  listItems,
  (newList) => {
    shoppingItems.value = newList;
  },
  { deep: true },
);

const check = (itemId: IShoppingItem['id'], isChecked: boolean) => {
  markItemIsDone(itemId, isChecked);
};

const remove = (itemId: IShoppingItem['id']) => {
  const index = listItems.value.findIndex((item) => item.id === itemId);

  if (index !== -1) {
    listItems.value.splice(index, 1);
  }
};

const isClearConfirming = ref(false);
let confirmTimerId: ReturnType<typeof setTimeout> | undefined;

const checkedItemsCount = computed(() => listItems.value.filter((item) => item.isDone).length);

const stopConfirmTimer = () => {
  if (confirmTimerId !== undefined) {
    clearTimeout(confirmTimerId);

    confirmTimerId = undefined;
  }
};

const resetClearConfirmation = () => {
  isClearConfirming.value = false;

  stopConfirmTimer();
};

const handleClearCheckedClick = () => {
  if (!isClearConfirming.value) {
    isClearConfirming.value = true;

    stopConfirmTimer();

    confirmTimerId = setTimeout(resetClearConfirmation, CLEAR_CONFIRM_TIMEOUT);

    return;
  }

  resetClearConfirmation();

  for (let index = listItems.value.length - 1; index >= 0; index -= 1) {
    if (listItems.value[index]?.isDone) {
      listItems.value.splice(index, 1);
    }
  }
};

watch(
  () => listItems.value.filter((item) => item.isDone).map((item) => item.id),
  resetClearConfirmation,
);

onUnmounted(stopConfirmTimer);

defineExpose({
  listItems,
});
</script>

<style scoped>
.shopping-list {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.shopping-list-clear__button {
  transition-property: color, background-color, border-color, box-shadow;
}

.shopping-list-clear__button_confirming {
  color: var(--color-typo-secondary);
  background-color: var(--color-bg-alert);
  border-color: var(--color-bg-alert);

  &:hover {
    box-shadow: none;
  }

  &:focus {
    color: var(--color-typo-secondary);
  }
}
</style>
