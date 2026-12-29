import { createPinia, setActivePinia, storeToRefs } from 'pinia';
import { describe, it, expect, beforeEach } from 'vitest';
import { useCalendarStore } from '@/stores/calendar/calendar';

describe('Calendar store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should generate months and days on empty state', () => {
    const calendarStore = useCalendarStore();
    const { months, days, getCurrentDay } = storeToRefs(calendarStore);

    expect(calendarStore.ensureCalendar()).toBe(true);
    expect(months.value.length).toEqual(7);
    expect(months.value[0].isFuture).toBe(true);
    expect(days.value.length).greaterThan(200);

    const currentDay = days.value.find((day) => day.isCurrent);

    expect(getCurrentDay.value).toEqual(currentDay);
  });

  it('should not regenerate calendar twice on the same day without force', () => {
    const calendarStore = useCalendarStore();

    expect(calendarStore.ensureCalendar()).toBe(true);
    const monthsRef = calendarStore.months;
    const daysRef = calendarStore.days;

    expect(calendarStore.ensureCalendar()).toBe(false);
    expect(calendarStore.months).toBe(monthsRef);
    expect(calendarStore.days).toBe(daysRef);

    expect(calendarStore.initCalendar()).toBe(true);
    expect(calendarStore.months).not.toBe(monthsRef);
  });

  it('should get all days by month id and month by index', () => {
    const calendarStore = useCalendarStore();

    calendarStore.initCalendar();

    const monthId = calendarStore.months[1].id;
    const daysByMonthId = calendarStore.getAllDaysByMonthId(monthId);

    expect(daysByMonthId.length).greaterThanOrEqual(28);
    expect(calendarStore.getMonthByIndex).toEqual(
      calendarStore.months[calendarStore.currentMonthIndex],
    );
    expect(calendarStore.getMonthIndexById(monthId)).toBe(1);
    expect(calendarStore.getMonthIndexById('unknown')).toBe(-1);
  });

  it('should expose next and previous month getters', () => {
    const calendarStore = useCalendarStore();

    calendarStore.initCalendar();
    calendarStore.setCurrentMonthIndex(2);

    const { getNextMonthFromCurrent, getPreviousMonthFromCurrent } = storeToRefs(calendarStore);

    expect(getNextMonthFromCurrent.value).toEqual(calendarStore.months[1]);
    expect(getPreviousMonthFromCurrent.value).toEqual(calendarStore.months[3]);
  });

  it('should preserve selected month on rebuild and fallback to isCurrent when it drops out of window', () => {
    const calendarStore = useCalendarStore();

    calendarStore.initCalendar();
    const preservedId = calendarStore.months[3].id;

    calendarStore.setCurrentMonthIndex(3);
    expect(calendarStore.ensureCalendar(true)).toBe(true);
    expect(calendarStore.getMonthByIndex.id).toBe(preservedId);

    const fakeMonth = { ...calendarStore.months[3], id: '019900' };

    calendarStore.months = [fakeMonth];
    calendarStore.currentMonthIndex = 0;

    expect(calendarStore.ensureCalendar(true)).toBe(true);
    expect(calendarStore.getMonthByIndex.isCurrent).toBe(true);
    expect(calendarStore.currentMonthIndex).toBe(
      calendarStore.months.findIndex((month) => month.isCurrent),
    );
  });

  it('should validate setCurrentMonthIndex and reject future or out-of-range indexes', () => {
    const calendarStore = useCalendarStore();

    calendarStore.initCalendar();
    calendarStore.setCurrentMonthIndex(1);

    calendarStore.setCurrentMonthIndex(0);
    expect(calendarStore.currentMonthIndex).toBe(1);

    calendarStore.setCurrentMonthIndex(-1);
    expect(calendarStore.currentMonthIndex).toBe(1);

    calendarStore.setCurrentMonthIndex(calendarStore.months.length);
    expect(calendarStore.currentMonthIndex).toBe(1);

    calendarStore.setCurrentMonthIndex(1.5);
    expect(calendarStore.currentMonthIndex).toBe(1);

    calendarStore.setCurrentMonthIndex(3);
    expect(calendarStore.currentMonthIndex).toBe(3);
  });
});
