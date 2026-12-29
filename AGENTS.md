# budget.it

## Project Overview

Vue 3 + TypeScript PWA для персонального учёта ежедневного и месячного бюджета. Приложение полностью клиентское (localStorage), работает офлайн.

## Tech Stack

- **Framework**: Vue 3 (`^3.5.16`, Composition API, `<script setup lang="ts">`)
- **Language**: TypeScript (`^5.8.3`, strict mode)
- **Build**: Vite (`^8.3.5`)
- **State**: Pinia (`^3.0.3`)
- **Router**: Vue Router (`^4.5.1`)
- **Testing**: Vitest (`^4.1.11`, jsdom) + `@vue/test-utils` + `@pinia/testing`
- **Lint/format**: ESLint (`^8.56.0`) + Prettier (`^3.5.3`)
- **PWA**: vite-plugin-pwa (Workbox)
- **Utils**: date-fns, @vueuse/core, lucide-vue-next, yup, uuid, @formkit/drag-and-drop
- **Node**: `>=22` (`.nvmrc` = `22`)

## Quick Commands

| Command                   | Description                                    |
| ------------------------- | ---------------------------------------------- |
| `npm run dev`             | Start dev server                               |
| `npm run build`           | Type-check + production build + copy 404.html  |
| `npm run preview`         | Preview production build                       |
| `npm run test:unit`       | Run all unit tests                             |
| `npm run test:unit:watch` | Watch mode                                     |
| `npm run test:coverage`   | Coverage report                                |
| `npm run lint`            | ESLint (auto-fix)                              |
| `npm run prettier:check`  | Check formatting (`src/`)                      |
| `npm run prettier:format` | Format all `src/`                              |
| `npm run type:check`      | TypeScript type-check                          |
| `npm run deploy`          | Deploy `dist/` to gh-pages                     |

Порядок проверок: `prettier:check → type:check → lint → test:unit`.

## Architecture

```
View → Component → Store → localStorage
```

- API-слоя нет. Все данные хранятся на клиенте.
- Персистентность — через `useLocalStorage` из `@vueuse/core`, ключи `budget.it:*` (`budget.it:expenses`, `budget.it:currencies`, `budget.it:daily`, `budget.it:monthlyDailyBudget`, `budget.it:shopping-tems`, `budget.it:lastUpdateDate`, `budget.it:lastBackupDate` и т.п.).
- Точка входа — `src/main.ts` (Vue + Pinia + Router + глобальные стили).
- Роутер — `src/router/index.ts` (маршруты и создание роутера).
- Страницы — `src/views/*View.vue`.
- Компоненты — `src/components/` (UI-компоненты в `src/components/ui/`, контролы в `src/components/ui/controls/`, формы в `src/components/forms/`, лейауты в `src/components/layouts/`).
- Состояние — Pinia-сторы в `src/stores/<name>/<name>.ts`.
- Хелперы — `src/helpers/<name>/<name>.ts`.
- Типы — `src/types.ts`.
- Стили — `src/assets/css/main.css` (импортирует партиалы `_colors.css`, `_typo.css`, `_rounded.css` и т.д.).
- PWA-конфигурация — `vite.config.ts`.

## Conventions

### File & Folder Naming

- Components: `BaseName/BaseName.vue` (PascalCase, one folder per component)
- Views: `PascalCaseView.vue` (suffixed with `View`), лежат в `src/views/`
- Stores: `stores/<name>/<name>.ts` (kebab-case dir, camelCase file)
- Helpers: `helpers/<name>/<name>.ts` (camelCase)
- Tests: `*.spec.ts` colocated next to source file
- Barrel exports: `src/stores/index.ts`, `src/helpers/index.ts`

### SFC

- `<script setup lang="ts">` обязателен, Options API запрещён. Один компонент — `.vue` + `.spec.ts` рядом.
- Порядок блоков в файле — локальный: `<template>` → `<script>` → `<style>` (script-first не используется).
- Props: `interface IProps` объявляется после всех импортов и до `defineProps<IProps>()`; значения по умолчанию — через `withDefaults`.
- Emits: функциональная типизированная форма `defineEmits<{ eventName: [payloadType] }>()`. Для событий без payload допустима массивная форма `defineEmits(['eventName'])`.
- Слоты: при необходимости типизируются через `defineSlots`.
- `storeToRefs` — для чтения `state`/`getters` Pinia; `actions` — обычной деструктуризацией стора.
- Порядок внутри `<script setup>` (после импортов):
  1. `defineProps` / `defineEmits`
  2. `useRoute` / `useRouter`
  3. Сторы Pinia
  4. Композаблы
  5. `ref` / `reactive`
  6. `computed`
  7. `watch`
  8. Методы / функции
  9. Lifecycle-хуки (`onMounted`, `onUnmounted` и т.д.)
- Порядок атрибутов в шаблоне (enforced `vue/attributes-order`):
  1. `v-for`
  2. `v-if` / `v-else-if` / `v-else` / `v-show`
  3. `v-once` / `v-pre`
  4. `id`
  5. `ref` / `key` / `slot`
  6. `v-model`
  7. прочие директивы
  8. `v-bind` / статические атрибуты (`class`, `data-*`, `:prop`)
  9. события `@...`
  10. `v-text` / `v-html`

### TypeScript

- Интерфейсы префиксуются `I` (`IExpense`, `IDay`, `IProps`).
- Типы — в `src/types.ts`.
- Path alias `@/` → `./src/`.
- `import type { ... }` — отдельным оператором (enforced `@typescript-eslint/consistent-type-imports`, `prefer: 'type-imports'`, `fixStyle: 'separate-type-imports'`).
- `Array<T>` для составных/дженерик-типов (`Array<IExpense>`, `Array<IMonth>`), `T[]` для простых (`number[]`, `string[]`); остальные встроенные дженерики (`Promise<T>`, `Record<K, V>`) — в `<>`.
- Порядок объявлений в модуле (`.ts` и `<script setup>`): импорты → интерфейсы → типы → константы → функции/экспорты. Все интерфейсы — одним блоком сверху, затем типы, затем константы. В `<script setup>` дополнительно действует порядок реактивных объявлений из раздела «SFC».
- Функции в новом коде — стрелочные: `const handleClick = () => { ... };`. `function`-декларации не добавляем.
- Фигурные скобки обязательны для всех блоков (enforced `curly: ['error', 'all']`), без сокращённой формы `if () return`.
- Логические блоки (импорты, объявления, функции, тесты) разделяются пустыми строками.
- Импорты группируются подряд, без пустых строк между группами: `type` → внешние библиотеки → `@/...` → относительные. Правило не enforced линтером — соглашение для нового кода.
- `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`.
- Generic-компоненты при необходимости: `<script setup lang="ts" generic="T extends ...">`.
- Prettier: `semi: true`, `singleQuote: true`, `tabWidth: 2`, `printWidth: 100`, `trailingComma: 'all'`.
- ESLint: `no-console` error, `no-debugger` error, single quotes, semicolons required, `curly: all`, `vue/attributes-order`, `@typescript-eslint/consistent-type-imports`.

### Pinia

- Options API (`state` / `getters` / `actions`).
- Персистентность — через `useLocalStorage` из `@vueuse/core` (не прямой `localStorage`).
- Все сторы реэкспортируются через `src/stores/index.ts`; тест стора лежит рядом (`storeName.spec.ts`).
- Читать `state` / `getters` — только через `storeToRefs`; `actions` — обычной деструктуризацией стора.

```ts
const commonStore = useCommonStore();
const { isAddExpenseInputVisible } = storeToRefs(commonStore); // state/getters
const { showAddExpenseInput } = commonStore; // actions
```

- Запись в стор — только из actions; компоненты и композаблы вызывают actions, но не мутируют состояние напрямую.
- `$patch({ ... })` — атомарная запись нескольких скалярных полей; `$patch((state) => { ... })` — когда вложенный объект нужно заменить, а не смержить.
- Одиночное поле можно присваивать напрямую; `$patch` для одного поля не писать.
- `store.$state = { ... }` запрещён: он вызывает merge, а не замену состояния.
- `$reset()` разрешён только для чисто UI-сторов без инвариантов; для localStorage-сторов сброс — отдельным явным action.

### Testing

- **Инструменты**: Vitest + jsdom + `@vue/test-utils` + `@pinia/testing`; e2e нет (`vitest.config.ts` исключает `e2e/*`).
- **Типы тестов**:
  - UI-компоненты — `mount` / `shallowMount` из `@vue/test-utils`;
  - хелперы (чистые функции) — прямой импорт, без `mount`;
  - сторы Pinia — `setActivePinia(createPinia())`, прямой вызов actions;
  - компоненты со сторами — `setActivePinia(createPinia())` или `createTestingPinia` перед `mount`.
- `let wrapper` объявляется на уровне `describe`; `beforeEach` → `mount()`, `afterEach` → `wrapper.unmount()`. `mount` внутри `it()` — только для слотов (`wrapper.setSlots()` недоступен).
- Смена пропсов — через `await wrapper.setProps()`.
- Тип обёртки — `ReturnType<typeof mount<typeof Component>>` (или соответствующий `shallowMount`).
- Данные — реальные типы из `src/types.ts` (`import type { IExpense } from '@/types'`), без самописных мок-типов.
- В новых компонентах и спеках НЕ использовать `data-test-id` (и подобные тестовые атрибуты): искать элементы по тексту/контенту, например `wrapper.findAllComponents(...).find(...)`.
- НЕ заводить локальные хелперы-фабрики (`createXxx`, `mountWithXxx`) и компоненты-обвязки через `defineComponent`/`h()`. Тонкие getter-хелперы только для поиска/доступа к UI-элементам допустимы (например, `getClearButton`), без логики сценария.
- Повторяющиеся сценарии — через `it.each`.
- `await nextTick()` после VTU-хелперов (`await wrapper.setProps()`, `await trigger()`, `await setValue()`) не нужен — они сами дожидаются обновления DOM. `nextTick` нужен только при изменении состояния в обход хелперов: прямая мутация `ref`/`reactive`/Pinia-стора, вызов метода компонента, таймеры, роутер.
- `nextTick` импортируется из `vue`: `import { nextTick } from 'vue'` (не `await wrapper.vm.$nextTick()`).
- Промисы (мок-запросы, асинхронные actions) — `await flushPromises()` из `@vue/test-utils`, а не `nextTick`.
- Пустые строки вокруг `await`-блоков: подготовка → пустая строка → `await`-блок → пустая строка → проверки. Несколько подряд идущих `await` — один блок без пустых строк внутри. `expect` подряд пустыми строками не разделяются.

```ts
const input = wrapper.find('input');
input.setValue('milk');

await input.trigger('submit');

expect(wrapper.emitted('submit')?.[0]).toEqual(['milk']);
expect(wrapper.text()).toContain('milk');
```

```ts
await router.push('/122026');
await router.isReady();

expect(router.currentRoute.value.params.slug).toBe('122026');
```

- **Именование**: `describe('ComponentName')` (PascalCase), `describe('Xxx Store')` для сторов; `it('should ...')`.
- **v-model**: проп `modelValue`, emit проверяется через `wrapper.emitted('update:modelValue')`.
- **Fake timers**: `vi.useFakeTimers()` + `vi.setSystemTime()` в `beforeEach`/`beforeAll`; обязательный `vi.useRealTimers()` в `afterEach`/`afterAll`.
- **Паттерны моков**:
  - стор: `vi.mock('@/stores', () => ({ useXxxStore: () => ({ ... }) }))`;
  - `@vueuse/core` для `useLocalStorage`: `vi.mock('@vueuse/core', () => ({ useLocalStorage: (key, def) => ref(def) }))`.

### CSS

- Чистый CSS (без препроцессоров и Tailwind).
- `<style scoped>` обязателен.
- БЭМ-классы от имени компонента: `.expense`, `.expense__item`, `.expense__action-banner`; модификаторы — суффиксом (`.shopping-item_checked`, `.expense-list-controls__button_add`).
- Размеры элементов (`width`, `height`, `min-width`, `max-width`, `min-height`, `max-height`) — в `px`.
- Отступы (`padding`, `margin`, `gap`, `inset`), типографика (`font-size`, `line-height`, `letter-spacing`) и остальное (`border`, `outline`, `border-radius`, `translate`) — в `rem`.
- Цвета и радиусы — через существующие CSS-переменные проекта: `--color-*`, `--rounded-*`, `--slate-*`, `--typo-size-*`. Новые префиксы токенов (например `--r-*`) не вводим.

### Git Hooks

- `pre-commit`: `prettier:check → type:check → lint`
- `pre-push`: `test:unit`
