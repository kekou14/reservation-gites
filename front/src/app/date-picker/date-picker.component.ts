import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';

interface DateStatus {
  date: Date;
  available: boolean;
  isSelected: boolean;
  isToday: boolean;
  isStartDate: boolean;
  isEndDate: boolean;
  isInRange: boolean;
}

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="date-picker-container">
      <h1>Réservation de votre séjour</h1>
      <p class="subtitle">Sélectionnez vos dates d'arrivée et de départ</p>

      <div class="calendar-header">
        <div class="month-navigation">
          <button (click)="previousMonth()" class="nav-button" aria-label="Mois précédent">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
          </button>
          <h2>{{ currentMonthName() }} {{ currentYear() }}</h2>
          <button (click)="nextMonth()" class="nav-button" aria-label="Mois suivant">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="weekdays">
        @for (day of weekdays; track day) {
          <div class="weekday">{{ day }}</div>
        }
      </div>

      <div class="days-grid">
        @for (week of calendarWeeks(); track week[0].date.getTime()) {
          <div class="week">
            @for (day of week; track day.date.getTime()) {
              @if (day.date.getMonth() !== currentMonth().getMonth()) {
                <div class="day other-month">
                  {{ day.date.getDate() }}
                </div>
              } @else {
                <button 
                  class="day {
                    'available': day.available,
                    'unavailable': !day.available,
                    'selected': day.isSelected,
                    'today': day.isToday,
                    'start-date': day.isStartDate,
                    'end-date': day.isEndDate,
                    'in-range': day.isInRange
                  }"
                  (click)="selectDate(day.date)"
                  [attr.aria-label]="'Sélectionner le ' + formatDate(day.date)"
                  [disabled]="!day.available"
                >
                  <span class="day-number">{{ day.date.getDate() }}</span>
                </button>
              }
            }
          </div>
        }
      </div>

      <div class="selection-info">
        <div class="selection-display">
          <div class="date-display">
            <span class="label">Arrivée:</span>
            <span class="date-value">{{ startDate() ? formatDate(startDate()!) : '--/--/----' }}</span>
          </div>
          <div class="date-display">
            <span class="label">Départ:</span>
            <span class="date-value">{{ endDate() ? formatDate(endDate()!) : '--/--/----' }}</span>
          </div>
        </div>
        @if (startDate() && endDate()) {
          <div class="nights-display">
            <span class="label">Nombre de nuits:</span>
            <span class="nights-value">{{ calculateNights() }}</span>
          </div>
        }
      </div>

      <div class="legend">
        <div class="legend-item">
          <span class="legend-color available"></span>
          <span>Disponible</span>
        </div>
        <div class="legend-item">
          <span class="legend-color unavailable"></span>
          <span>Indisponible</span>
        </div>
        <div class="legend-item">
          <span class="legend-color selected"></span>
          <span>Sélectionné</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .date-picker-container {
      max-width: 800px;
      margin: 2rem auto;
      padding: 2rem;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #333;
    }

    h1 {
      text-align: center;
      color: #2c3e50;
      margin-bottom: 0.5rem;
      font-size: 2rem;
    }

    .subtitle {
      text-align: center;
      color: #7f8c8d;
      margin-bottom: 2rem;
      font-size: 1.1rem;
    }

    .calendar-header {
      display: flex;
      justify-content: center;
      margin-bottom: 1.5rem;
    }

    .month-navigation {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .month-navigation h2 {
      margin: 0;
      font-size: 1.5rem;
      color: #2c3e50;
      font-weight: 600;
    }

    .nav-button {
      background: #3498db;
      border: none;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.2s;
      color: white;
    }

    .nav-button:hover {
      background: #2980b9;
    }

    .nav-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .nav-button svg {
      width: 20px;
      height: 20px;
    }

    .weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .weekday {
      text-align: center;
      font-weight: 600;
      color: #7f8c8d;
      padding: 0.75rem 0;
      font-size: 0.9rem;
    }

    .days-grid {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .week {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.5rem;
    }

    .day {
      aspect-ratio: 1;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      font-size: 0.9rem;
      font-weight: 500;
      background: transparent;
    }

    .day:hover:not(.unavailable):not(:disabled) {
      transform: scale(1.05);
    }

    .day:disabled {
      cursor: not-allowed;
      opacity: 0.4;
    }

    .day-number {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .available {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .available:not(.selected):not(.in-range):hover:not(:disabled) {
      background: #c8e6c9;
    }

    .unavailable {
      background: #ffebee;
      color: #c62828;
    }

    .today {
      border: 2px solid #3498db;
    }

    .selected {
      background: #3498db !important;
      color: white !important;
    }

    .start-date, .end-date {
      border-radius: 50%;
    }

    .in-range {
      background: #bbdefb;
      color: #1565c0;
    }

    .other-month {
      color: #bdc3c7;
      background: transparent;
    }

    .other-month:hover {
      background: transparent;
      transform: none;
    }

    .selection-info {
      margin-top: 2rem;
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .selection-display {
      display: flex;
      gap: 2rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .date-display {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .label {
      font-size: 0.9rem;
      color: #7f8c8d;
      font-weight: 500;
    }

    .date-value {
      font-size: 1.2rem;
      color: #2c3e50;
      font-weight: 600;
    }

    .nights-display {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.5rem;
      padding-top: 0.5rem;
      border-top: 1px solid #e0e0e0;
    }

    .nights-value {
      font-size: 1.3rem;
      color: #27ae60;
      font-weight: 700;
    }

    .legend {
      display: flex;
      justify-content: center;
      gap: 2rem;
      margin-top: 2rem;
      flex-wrap: wrap;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #7f8c8d;
    }

    .legend-color {
      width: 20px;
      height: 20px;
      border-radius: 4px;
    }

    .legend-color.available {
      background: #e8f5e9;
      border: 1px solid #2e7d32;
    }

    .legend-color.unavailable {
      background: #ffebee;
      border: 1px solid #c62828;
    }

    .legend-color.selected {
      background: #3498db;
      border: 1px solid #2980b9;
    }

    @media (max-width: 600px) {
      .date-picker-container {
        padding: 1rem;
        margin: 1rem;
      }

      h1 {
        font-size: 1.5rem;
      }

      .weekday {
        font-size: 0.8rem;
        padding: 0.5rem 0;
      }

      .day {
        font-size: 0.8rem;
      }

      .selection-display {
        flex-direction: column;
        gap: 1rem;
      }

      .legend {
        gap: 1rem;
      }
    }
  `]
})
export class DatePickerComponent {
  // State
  protected currentDate = signal(new Date());
  protected startDate = signal<Date | null>(null);
  protected endDate = signal<Date | null>(null);
  protected hoverDate = signal<Date | null>(null);

  // Month names for display
  private monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                       'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  protected weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  // Example unavailable dates (in real app, fetch from API)
  private unavailableDates: Date[] = this.generateSampleUnavailableDates();

  constructor() {
    // Reset selection when month changes
    effect(() => {
      this.currentMonth();
    });
  }

  // Computed properties
  protected currentMonth = computed(() => {
    const date = this.currentDate();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  protected currentMonthName = computed(() => {
    return this.monthNames[this.currentMonth().getMonth()];
  });

  protected currentYear = computed(() => {
    return this.currentMonth().getFullYear();
  });

  protected calendarWeeks = computed(() => {
    const year = this.currentMonth().getFullYear();
    const month = this.currentMonth().getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Get the day of the week for the first day (0 = Sunday, 1 = Monday, etc.)
    const firstDayOfWeek = firstDay.getDay();
    // Adjust to make Monday the first day (ISO standard)
    const startDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    // Get the day of the week for the last day
    const lastDayOfWeek = lastDay.getDay();
    const endDay = lastDayOfWeek === 0 ? 6 : lastDayOfWeek - 1;
    
    // Calculate days from previous month
    const daysFromPrevMonth = startDay;
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    // Calculate days from next month
    const daysFromNextMonth = 6 - endDay;
    
    const weeks: DateStatus[][] = [];
    let currentWeek: DateStatus[] = [];
    
    // Days from previous month
    for (let i = daysFromPrevMonth - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      currentWeek.push(this.createDateStatus(date));
    }
    
    // Days from current month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day);
      currentWeek.push(this.createDateStatus(date));
      
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    
    // Days from next month
    for (let day = 1; day <= daysFromNextMonth; day++) {
      const date = new Date(year, month + 1, day);
      currentWeek.push(this.createDateStatus(date));
      
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
    
    return weeks;
  });

  // Navigation
  protected nextMonth() {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear(), current.getMonth() + 1, 1));
  }

  protected previousMonth() {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear(), current.getMonth() - 1, 1));
  }

  // Date selection
  protected selectDate(date: Date) {
    const start = this.startDate();
    const end = this.endDate();
    
    // Cannot select past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) {
      return;
    }
    
    if (!start || (start && end)) {
      // Set start date (either first selection or after both are selected)
      this.startDate.set(date);
      this.endDate.set(null);
    } else if (start && !end) {
      // Set end date
      if (date < start) {
        // If clicking a date before start, make it the new start date
        this.startDate.set(date);
      } else {
        this.endDate.set(date);
      }
    }
  }

  // Format date for display
  protected formatDate(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  // Calculate number of nights
  protected calculateNights(): number {
    const start = this.startDate();
    const end = this.endDate();
    
    if (!start || !end) return 0;
    
    const timeDiff = end.getTime() - start.getTime();
    return Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  }

  // Create date status object
  private createDateStatus(date: Date): DateStatus {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    
    const start = this.startDate();
    const end = this.endDate();
    
    // Check if date is unavailable
    const isUnavailable = this.isDateUnavailable(normalizedDate);
    
    // Check if date is today
    const isToday = normalizedDate.getTime() === today.getTime();
    
    // Check if date is selected
    const isSelected = (start && normalizedDate.getTime() === start.getTime()) ||
                       (end && normalizedDate.getTime() === end.getTime());
    
    // Check if date is start or end
    const isStartDate = start && normalizedDate.getTime() === start.getTime();
    const isEndDate = end && normalizedDate.getTime() === end.getTime();
    
    // Check if date is in range
    let isInRange = false;
    if (start && end) {
      isInRange = normalizedDate > start && normalizedDate < end;
    }
    
    return {
      date: normalizedDate,
      available: !isUnavailable && normalizedDate >= today,
      isSelected: !!isSelected,
      isToday,
      isStartDate: !!isStartDate,
      isEndDate: !!isEndDate,
      isInRange
    };
  }

  // Check if a date is unavailable
  private isDateUnavailable(date: Date): boolean {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    
    return this.unavailableDates.some(unavailableDate => {
      const normalizedUnavailable = new Date(unavailableDate);
      normalizedUnavailable.setHours(0, 0, 0, 0);
      return normalizedUnavailable.getTime() === normalizedDate.getTime();
    });
  }

  // Generate sample unavailable dates (for demo)
  private generateSampleUnavailableDates(): Date[] {
    const dates: Date[] = [];
    const today = new Date();
    
    // Some past dates
    for (let i = -10; i < 0; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    
    // Some future dates (every Friday and Saturday for the next 3 months)
    for (let i = 0; i < 90; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dayOfWeek = date.getDay();
      // Make some Fridays and Saturdays unavailable (5 = Friday, 6 = Saturday)
      if (dayOfWeek === 5 || dayOfWeek === 6) {
        // Only 50% chance to make it unavailable for demo
        if (Math.random() > 0.5) {
          dates.push(date);
        }
      }
    }
    
    return dates;
  }
}
