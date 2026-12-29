<template>
  <div class="expenses-list-controls wrapper">
    <div class="expenses-list-controls__glass">
      <div class="glass-effect"></div>
      <div class="glass-tint"></div>
    </div>

    <div class="expenses-list-controls__inner">
      <BaseButton
        size="sm"
        theme="flat"
        :is-disabled="!getPreviousMonthFromCurrent"
        data-test-id="previous-month-button"
        @click="handleMonthNavigate('prev')"
      >
        <template #leftIcon>
          <ChevronLeft class="icon icon_md" />
        </template>
        <template #text>
          {{ getPreviousMonthFromCurrent?.name }}
        </template>
      </BaseButton>

      <div class="expenses-list-controls__button expenses-list-controls__button_add">
        <BaseButton
          theme="brand"
          size="circle"
          :is-disabled="!getMonthByIndex?.isCurrent"
          data-test-id="add-expense-button"
          @click="showExpenseInputHandler()"
        >
          <template #rightIcon>
            <Banknote class="icon icon_lg" />
          </template>
        </BaseButton>
      </div>

      <BaseButton
        size="sm"
        theme="flat"
        :is-disabled="getNextMonthFromCurrent?.isFuture ?? true"
        data-test-id="next-month-button"
        @click="handleMonthNavigate('next')"
      >
        <template #rightIcon>
          <ChevronRight class="icon icon_md" />
        </template>
        <template #text>
          {{ getNextMonthFromCurrent?.name }}
        </template>
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MonthNavigationDirection } from '@/helpers/monthNavigation/monthNavigation';
import { nextTick } from 'vue';
import { storeToRefs } from 'pinia';
import { isNavigationFailure, useRouter } from 'vue-router';
import { Banknote, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import BaseButton from '@/components/ui/controls/BaseButton/BaseButton.vue';
import { useCommonStore, useCalendarStore } from '@/stores';
import { navigateToMonth } from '@/helpers/monthNavigation/monthNavigation';

const router = useRouter();
const commonStore = useCommonStore();
const calendarStore = useCalendarStore();

const { showAddExpenseInput } = commonStore;
const { getMonthByIndex, getPreviousMonthFromCurrent, getNextMonthFromCurrent } =
  storeToRefs(calendarStore);

const handleMonthNavigate = async (direction: MonthNavigationDirection): Promise<void> => {
  const month =
    direction === 'prev' ? getPreviousMonthFromCurrent.value : getNextMonthFromCurrent.value;

  if (!month) {
    return;
  }

  try {
    await navigateToMonth(router, month.id, direction);
  } catch (error) {
    if (isNavigationFailure(error)) {
      return;
    }

    throw error;
  }
};

const showExpenseInputHandler = () => {
  showAddExpenseInput();

  nextTick(() => {
    const input = document.getElementById('expense-input');
    input?.focus();
  });
};

defineExpose({
  showExpenseInputHandler,
  handleMonthNavigate,
});
</script>

<style scoped>
.expenses-list-controls {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 50px;
  background: var(--color-bg-surface-glass);
  border-radius: var(--rounded-md);
  border: 1px solid var(--color-bg-border);
  overflow: hidden;
}

.expenses-list-controls__glass {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: var(--rounded-md);
  overflow: hidden;
}

.expenses-list-controls__inner {
  position: relative;
  display: flex;
  width: 100%;
  z-index: 10;
}

.expenses-list-controls__button_add {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translateX(-50%) translateY(-50%);
  z-index: 10;

  button {
    width: 48px;
    height: 48px;
  }
}
</style>
