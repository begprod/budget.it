<template>
  <BaseLayout>
    <template #wrapper>
      <BaseExpenses />
    </template>
  </BaseLayout>
</template>

<script setup lang="ts">
import { onBeforeMount, onUnmounted } from 'vue';
import { useSettingsStore, useCalendarStore, useExpensesStore } from '@/stores';
import BaseLayout from '@/components/layouts/BaseLayout/BaseLayout.vue';
import BaseExpenses from '@/components/BaseExpenses/BaseExpenses.vue';

const settingsStore = useSettingsStore();
const calendarStore = useCalendarStore();
const expensesStore = useExpensesStore();
const { initMonthlyDailyBudgetObject } = settingsStore;
const { ensureCalendar } = calendarStore;
const { initExpensesObject } = expensesStore;

const syncCalendarData = () => {
  const updated = ensureCalendar();

  if (updated) {
    initExpensesObject();
    initMonthlyDailyBudgetObject();
  }
};

onBeforeMount(() => {
  ensureCalendar();
  initMonthlyDailyBudgetObject();
  initExpensesObject();

  window.addEventListener('focus', syncCalendarData);
  window.addEventListener('visibilitychange', syncCalendarData);
});

onUnmounted(() => {
  window.removeEventListener('focus', syncCalendarData);
  window.removeEventListener('visibilitychange', syncCalendarData);
});
</script>

<style scoped>
.form-bar-add-expense {
  position: absolute;
  top: calc(100% + 10px);
  width: 100%;
  border-radius: var(--rounded-md);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
  z-index: 50;
}
</style>
