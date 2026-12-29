<template>
  <BaseLayout>
    <template #wrapper>
      <div class="not-found">
        <div class="glass-effect"></div>
        <div class="glass-tint"></div>

        <div class="not-found__inner">
          <div class="not-found__code">404</div>
          <p class="not-found__text">Month or page not found</p>

          <BaseButton theme="brand" size="sm" @click="goToCurrentMonth">
            <template #leftIcon>
              <CalendarX class="icon icon_md" />
            </template>
            <template #text>Back to current month</template>
          </BaseButton>
        </div>
      </div>
    </template>
  </BaseLayout>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { CalendarX } from 'lucide-vue-next';
import BaseLayout from '@/components/layouts/BaseLayout/BaseLayout.vue';
import BaseButton from '@/components/ui/controls/BaseButton/BaseButton.vue';

const router = useRouter();

const goToCurrentMonth = () => {
  router.push({ name: 'home' });
};
</script>

<style scoped>
.not-found {
  position: relative;
  overflow: hidden;
  margin-top: 1rem;
  padding: 2.5rem 1.25rem;
  background: var(--color-bg-surface-glass);
  border: 1px solid var(--color-bg-border);
  border-radius: var(--rounded-lg);
}

.not-found__inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
  z-index: 10;
}

.not-found__code {
  font-size: var(--typo-size-4xl);
  font-weight: bold;
  line-height: 1;
  color: var(--color-typo-brand);
}

.not-found__text {
  color: var(--color-typo-primary);
  font-size: var(--typo-size-sm);
}
</style>
