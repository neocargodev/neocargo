'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays,
} from 'date-fns';
import { es } from 'date-fns/locale';
import styles from './DatePicker.module.css';
import { cn } from '@/lib/utils/cn';
import { ChevronLeft, ChevronRight, Calendar, ChevronDown, ChevronUp } from 'lucide-react';

interface DatePickerProps {
  value: string; // ISO string or yyyy-mm-dd
  onChange: (value: string) => void;
  minDate?: Date | null;
  placeholder?: string;
  className?: string;
}

export function DatePicker({ value, onChange, minDate, placeholder = 'Seleccionar fecha', className }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [view, setView] = useState<'calendar' | 'years'>('calendar');
  const containerRef = useRef<HTMLDivElement>(null);
  const yearsRef = useRef<HTMLDivElement>(null);

  const parseValue = (val: string) => {
    if (!val) return null;
    if (val.includes('T')) return new Date(val);
    const [y, m, d] = val.split('-').map(Number);
    if (!y || !m || !d) return new Date(val);
    return new Date(y, m - 1, d);
  };

  const selectedDate = parseValue(value);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const handleDateClick = (day: Date) => {
    if (minDate && day < minDate && !isSameDay(day, minDate)) return;
    onChange(format(day, 'yyyy-MM-dd'));
    setIsOpen(false);
  };

  const handleYearClick = (year: number) => {
    const newDate = new Date(currentMonth);
    newDate.setFullYear(year);
    setCurrentMonth(newDate);
    setView('calendar');
  };

  const toggleView = () => setView(view === 'calendar' ? 'years' : 'calendar');

  useEffect(() => {
    if (view === 'years' && yearsRef.current) {
      const selected = yearsRef.current.querySelector(`.${styles.selectedYear}`);
      if (selected) selected.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }, [view]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const renderHeader = () => {
    return (
      <div className={styles.header}>
        <button 
          type="button" 
          onClick={prevMonth} 
          className={styles.navBtn}
          style={{ visibility: view === 'years' ? 'hidden' : 'visible' }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className={styles.monthTitle} onClick={toggleView}>
          {format(currentMonth, view === 'years' ? 'yyyy' : 'MMMM yyyy', { locale: es })}
          {view === 'calendar' ? (
            <ChevronDown className="w-4 h-4 opacity-50" />
          ) : (
            <ChevronUp className="w-4 h-4 opacity-50" />
          )}
        </div>
        <button 
          type="button" 
          onClick={nextMonth} 
          className={styles.navBtn}
          style={{ visibility: view === 'years' ? 'hidden' : 'visible' }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  };

  const renderYearSelector = () => {
    const currentYear = currentMonth.getFullYear();
    const years = [];
    const startYear = 1940; // Broad range for birthdays / events
    const endYear = 2050;

    for (let y = startYear; y <= endYear; y++) {
      years.push(y);
    }

    return (
      <div className={styles.yearGrid} ref={yearsRef}>
        {years.map((y) => (
          <div
            key={y}
            className={cn(styles.yearCell, y === currentYear && styles.selectedYear)}
            onClick={() => handleYearClick(y)}
          >
            {y}
          </div>
        ))}
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return (
      <div className={styles.daysRow}>
        {days.map((d) => (
          <div key={d} className={styles.dayLabel}>
            {d}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, "d");
        const cloneDay = day;
        const isBeforeMin = minDate && day < minDate && !isSameDay(day, minDate);

        days.push(
          <div
            className={cn(
              styles.cell,
              !isSameMonth(day, monthStart) || isBeforeMin ? styles.disabledCell : "",
              selectedDate && isSameDay(day, selectedDate) ? styles.selectedCell : ""
            )}
            key={day.toString()}
            onClick={() => !isBeforeMin && handleDateClick(cloneDay)}
          >
            <span className={styles.number}>{formattedDate}</span>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className={styles.weekRow} key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className={styles.calendarBody}>{rows}</div>;
  };

  return (
    <div className={cn(styles.container, className)} ref={containerRef}>
      <button 
        type="button" 
        className={cn(styles.trigger, isOpen && styles.triggerActive)} 
        onClick={() => {
          if (!isOpen) setView('calendar');
          setIsOpen(!isOpen);
        }}
      >
        <Calendar className="w-4 h-4 text-gray-500" />
        <span className={cn(styles.value, !value && styles.placeholder)}>
          {selectedDate ? format(selectedDate, 'dd MMM yyyy', { locale: es }) : placeholder}
        </span>
      </button>

      {isOpen && (
        <div className={styles.popover}>
          {renderHeader()}
          {view === 'calendar' ? (
            <>
              {renderDays()}
              {renderCells()}
            </>
          ) : (
            renderYearSelector()
          )}
        </div>
      )}
    </div>
  );
}
