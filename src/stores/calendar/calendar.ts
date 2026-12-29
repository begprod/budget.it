import type { ICalendarStore, IDay } from '@/types';
import { defineStore } from 'pinia';
import { generateMonths, generateDays } from '@/helpers';

export const useCalendarStore = defineStore('calendar', {
  state: (): ICalendarStore => ({
    currentMonthIndex: 1,
    months: [],
    days: [],
    lastGeneratedDate: '',
  }),

  getters: {
    getMonthByIndex: (state) => {
      return state.months[state.currentMonthIndex];
    },
    getNextMonthFromCurrent: (state) => {
      return state.months[state.currentMonthIndex - 1];
    },
    getPreviousMonthFromCurrent: (state) => {
      return state.months[state.currentMonthIndex + 1];
    },
    getAllDaysByMonthId:
      (state) =>
      (monthId: string): Array<IDay> => {
        return state.days.filter((day) => day.monthId === monthId);
      },
    getCurrentDay: (state) => {
      return state.days.find((day) => day.isCurrent);
    },
    getMonthIndexById:
      (state) =>
      (monthId: string): number => {
        return state.months.findIndex((month) => month.id === monthId);
      },
  },

  actions: {
    setCurrentMonthIndex(index: number) {
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= this.months.length ||
        this.months[index].isFuture
      ) {
        return;
      }

      this.currentMonthIndex = index;
    },
    ensureCalendar(force = false): boolean {
      const todayKey = new Date().toLocaleDateString();

      if (!force && this.months.length > 0 && this.lastGeneratedDate === todayKey) {
        return false;
      }

      const selectedMonth = this.months[this.currentMonthIndex];
      const selectedMonthId = selectedMonth ? selectedMonth.id : undefined;
      const monthsList = generateMonths(5);
      const daysList = generateDays(monthsList);
      const nextMonth = generateMonths(0, 1);
      const nextMonthDays = generateDays(nextMonth);

      this.months = [...nextMonth, ...monthsList];
      this.days = [...nextMonthDays, ...daysList];

      const selectedMonthIndex = selectedMonthId ? this.getMonthIndexById(selectedMonthId) : -1;
      const currentMonthIndex = this.months.findIndex((month) => month.isCurrent);

      if (selectedMonthIndex !== -1 && !this.months[selectedMonthIndex].isFuture) {
        this.currentMonthIndex = selectedMonthIndex;
      } else {
        this.currentMonthIndex = currentMonthIndex !== -1 ? currentMonthIndex : 1;
      }

      this.lastGeneratedDate = todayKey;

      return true;
    },
    initCalendar() {
      return this.ensureCalendar(true);
    },
  },
});
