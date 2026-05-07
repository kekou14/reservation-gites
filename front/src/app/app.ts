import { Component } from '@angular/core';
import { DatePickerComponent } from './date-picker/date-picker.component';

@Component({
  selector: 'app-root',
  imports: [DatePickerComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
