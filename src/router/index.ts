import type { RouteRecordRaw } from 'vue-router';
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import DashboardView from '@/views/DashboardView.vue';
import SettingsView from '@/views/SettingsView.vue';
import SettingsMenuView from '@/views/SettingsMenuView.vue';
import SettingsDailyBudgetView from '@/views/SettingsDailyBudgetView.vue';
import SettingsCurrenciesView from '@/views/SettingsCurrenciesView.vue';
import SettingsImportExportView from '@/views/SettingsImportExportView.vue';
import ShoppingListView from '@/views/ShoppingListView.vue';
import NotFoundView from '@/views/NotFoundView.vue';
import { setupMonthNavigation } from '@/helpers/monthNavigation/monthNavigation';

export const routes: Array<RouteRecordRaw> = [
  {
    path: '/:slug(\\d{6})?',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/404',
    name: 'not-found',
    component: NotFoundView,
  },
  {
    path: '/shopping-list',
    name: 'shopping-list',
    component: ShoppingListView,
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
  },
  {
    path: '/settings',
    component: SettingsView,
    children: [
      {
        path: '',
        name: 'settings',
        component: SettingsMenuView,
      },
      {
        path: 'daily-budget',
        name: 'daily-budget',
        component: SettingsDailyBudgetView,
      },
      {
        path: 'currencies',
        name: 'currencies',
        component: SettingsCurrenciesView,
      },
      {
        path: 'import-export',
        name: 'import-export',
        component: SettingsImportExportView,
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
  },
];

export const router = createRouter({
  // @ts-ignore
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 };
  },
  routes,
});

setupMonthNavigation(router);
