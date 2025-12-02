import { Component, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Subject, takeUntil, finalize, catchError, of } from 'rxjs';

interface Planet {
  sign: string;
  degree: number;
}

interface ChartResult {
  _id?: string;
  id?: number;
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  sunSign: string;
  moonSign: string;
  risingSign: string;
  planets: {
    sun: Planet;
    moon: Planet;
    mercury: Planet;
    venus: Planet;
    mars: Planet;
    jupiter?: Planet;
    saturn?: Planet;
    uranus?: Planet;
    neptune?: Planet;
    pluto?: Planet;
  };
  notes?: string;
  createdAt?: string;
}

interface ApiResponse {
  success: boolean;
  data: ChartResult;
  error?: string;
}

type FormState = 'idle' | 'submitting' | 'success' | 'error';

@Component({
  selector: 'app-task2',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="calculator-universe">
      <div class="cosmic-bg">
        <div class="constellation"></div>
        <div class="nebula"></div>
      </div>

      <div class="calculator-container">
        <header class="calculator-header">
          <div class="header-glow"></div>
          <h1 class="title">
            <span class="title-decoration">⋆</span>
            Birth Chart Calculator
            <span class="title-decoration">⋆</span>
          </h1>
          <p class="subtitle">Unveil your cosmic blueprint written in the stars</p>
        </header>

        <div class="main-content">
          <section class="form-section" [class.minimized]="calculatedChart">
            <form [formGroup]="chartForm" (ngSubmit)="onSubmit()" class="chart-form">
              <div class="form-group">
                <label for="birthDate" class="form-label">
                  <span class="label-icon">📅</span>
                  Birth Date
                </label>
                <input 
                  type="date" 
                  id="birthDate"
                  formControlName="birthDate"
                  class="form-input"
                  [class.invalid]="isFieldInvalid('birthDate')"
                  [max]="maxDate"
                />
                <div class="field-error" *ngIf="isFieldInvalid('birthDate')">
                  <span *ngIf="chartForm.get('birthDate')?.errors?.['required']">
                    The cosmos needs your birth date to begin
                  </span>
                </div>
              </div>

              <div class="form-group">
                <label for="birthTime" class="form-label">
                  <span class="label-icon">⏰</span>
                  Birth Time
                </label>
                <input 
                  type="time" 
                  id="birthTime"
                  formControlName="birthTime"
                  class="form-input"
                  [class.invalid]="isFieldInvalid('birthTime')"
                />
                <div class="field-error" *ngIf="isFieldInvalid('birthTime')">
                  <span *ngIf="chartForm.get('birthTime')?.errors?.['required']">
                    The exact moment of birth aligns the planets
                  </span>
                  <span *ngIf="chartForm.get('birthTime')?.errors?.['pattern']">
                    Please enter a valid time format (HH:MM)
                  </span>
                </div>
                <p class="field-hint">For the most accurate reading, use exact birth time if known</p>
              </div>

              <div class="form-group">
                <label for="birthLocation" class="form-label">
                  <span class="label-icon">📍</span>
                  Birth Location
                </label>
                <input 
                  type="text" 
                  id="birthLocation"
                  formControlName="birthLocation"
                  class="form-input"
                  [class.invalid]="isFieldInvalid('birthLocation')"
                  placeholder="e.g., New York, NY"
                  autocomplete="off"
                />
                <div class="field-error" *ngIf="isFieldInvalid('birthLocation')">
                  <span *ngIf="chartForm.get('birthLocation')?.errors?.['required']">
                    Your birthplace determines the rising sign
                  </span>
                  <span *ngIf="chartForm.get('birthLocation')?.errors?.['minlength']">
                    Please provide a more specific location
                  </span>
                </div>
              </div>

              <div class="form-error" *ngIf="formState === 'error' && errorMessage">
                <span class="error-icon">⚠</span>
                {{ errorMessage }}
              </div>

              <button 
                type="submit" 
                class="submit-btn"
                [disabled]="chartForm.invalid || formState === 'submitting'"
                [class.loading]="formState === 'submitting'"
              >
                <span class="btn-content" *ngIf="formState !== 'submitting'">
                  <span class="btn-icon">✨</span>
                  Calculate My Chart
                </span>
                <span class="btn-loading" *ngIf="formState === 'submitting'">
                  <span class="spinner"></span>
                  Consulting the Stars...
                </span>
              </button>
            </form>
          </section>

          <section class="result-section" *ngIf="calculatedChart">
            <div class="result-card">
              <header class="result-header">
                <div class="success-badge">
                  <span class="badge-icon">✓</span>
                  Chart Calculated
                </div>
                <h2 class="result-title">{{ calculatedChart.name }}</h2>
                <p class="result-meta">
                  {{ formatDate(calculatedChart.birthDate) }} at {{ calculatedChart.birthTime }}
                  <br/>
                  <span class="location">{{ calculatedChart.birthLocation }}</span>
                </p>
              </header>

              <div class="big-three-result">
                <div class="sign-display sun">
                  <div class="sign-icon-wrapper">
                    <span class="sign-icon">☉</span>
                  </div>
                  <div class="sign-details">
                    <span class="sign-label">Sun Sign</span>
                    <span class="sign-value">{{ calculatedChart.sunSign }}</span>
                    <span class="sign-degree">{{ calculatedChart.planets.sun.degree }}°</span>
                  </div>
                  <span class="zodiac-glyph">{{ getZodiacSymbol(calculatedChart.sunSign) }}</span>
                </div>

                <div class="sign-display moon">
                  <div class="sign-icon-wrapper">
                    <span class="sign-icon">☽</span>
                  </div>
                  <div class="sign-details">
                    <span class="sign-label">Moon Sign</span>
                    <span class="sign-value">{{ calculatedChart.moonSign }}</span>
                    <span class="sign-degree">{{ calculatedChart.planets.moon.degree }}°</span>
                  </div>
                  <span class="zodiac-glyph">{{ getZodiacSymbol(calculatedChart.moonSign) }}</span>
                </div>

                <div class="sign-display rising">
                  <div class="sign-icon-wrapper">
                    <span class="sign-icon">↑</span>
                  </div>
                  <div class="sign-details">
                    <span class="sign-label">Rising Sign</span>
                    <span class="sign-value">{{ calculatedChart.risingSign }}</span>
                  </div>
                  <span class="zodiac-glyph">{{ getZodiacSymbol(calculatedChart.risingSign) }}</span>
                </div>
              </div>

              <div class="planets-result">
                <h3 class="planets-header">
                  <span class="header-icon">🪐</span>
                  Planetary Positions
                </h3>
                <div class="planets-table">
                  <div 
                    *ngFor="let planet of getPlanetsList(calculatedChart)" 
                    class="planet-row"
                  >
                    <span class="planet-symbol">{{ planet.symbol }}</span>
                    <span class="planet-name">{{ planet.name }}</span>
                    <span class="planet-sign">
                      {{ getZodiacSymbol(planet.data.sign) }} {{ planet.data.sign }}
                    </span>
                    <span class="planet-degree">{{ planet.data.degree }}°</span>
                  </div>
                </div>
              </div>

              <div class="result-actions">
                <button class="action-btn secondary" (click)="resetAndNew()">
                  <span class="btn-icon">↺</span>
                  Calculate Another
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --void-black: #050510;
      --cosmos-dark: #0d1321;
      --cosmos-purple: #1d2d50;
      --aurora-pink: #ff6b9d;
      --aurora-purple: #c471ed;
      --aurora-blue: #4facfe;
      --stardust-gold: #ffeaa7;
      --moonlight: #dfe6e9;
      --starlight: #ffffff;
      --cosmic-gray: #a0aec0;
      --error-red: #ff6b6b;
      --success-green: #51cf66;
      display: block;
      min-height: 100vh;
    }

    .calculator-universe {
      position: relative;
      min-height: 100vh;
      padding: 2rem;
      overflow: hidden;
    }

    .cosmic-bg {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, var(--void-black) 0%, var(--cosmos-dark) 50%, var(--cosmos-purple) 100%);
      z-index: -1;
    }

    .constellation {
      position: absolute;
      width: 100%;
      height: 100%;
      background-image: 
        radial-gradient(1px 1px at 100px 50px, var(--starlight), transparent),
        radial-gradient(1px 1px at 200px 150px, var(--starlight), transparent),
        radial-gradient(2px 2px at 300px 100px, var(--stardust-gold), transparent),
        radial-gradient(1px 1px at 400px 200px, var(--starlight), transparent),
        radial-gradient(2px 2px at 500px 50px, var(--starlight), transparent),
        radial-gradient(1px 1px at 50px 200px, var(--starlight), transparent),
        radial-gradient(2px 2px at 150px 300px, var(--stardust-gold), transparent);
      background-size: 600px 400px;
      animation: drift 60s linear infinite;
    }

    .nebula {
      position: absolute;
      top: 20%;
      right: -20%;
      width: 60%;
      height: 60%;
      background: radial-gradient(ellipse, rgba(196, 113, 237, 0.15), transparent 70%);
      filter: blur(40px);
      animation: nebulaPulse 8s ease-in-out infinite;
    }

    @keyframes drift {
      from { transform: translateX(0); }
      to { transform: translateX(-600px); }
    }

    @keyframes nebulaPulse {
      0%, 100% { opacity: 0.5; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(1.1); }
    }

    .calculator-container {
      position: relative;
      max-width: 900px;
      margin: 0 auto;
    }

    .calculator-header {
      text-align: center;
      margin-bottom: 3rem;
      position: relative;
    }

    .header-glow {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 300px;
      height: 100px;
      background: radial-gradient(ellipse, rgba(255, 107, 157, 0.2), transparent 70%);
      filter: blur(30px);
      pointer-events: none;
    }

    .title {
      font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, serif;
      font-size: clamp(1.8rem, 4vw, 2.8rem);
      font-weight: 300;
      color: var(--starlight);
      letter-spacing: 0.1em;
      margin: 0;
      position: relative;
    }

    .title-decoration {
      color: var(--stardust-gold);
      animation: twinkle 2s ease-in-out infinite;
    }

    .title-decoration:last-child {
      animation-delay: 1s;
    }

    @keyframes twinkle {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    .subtitle {
      font-size: 1rem;
      color: var(--cosmic-gray);
      margin-top: 0.75rem;
      font-style: italic;
    }

    .main-content {
      display: grid;
      gap: 2rem;
    }

    .form-section {
      transition: all 0.5s ease;
    }

    .form-section.minimized {
      opacity: 0.7;
    }

    .chart-form {
      background: linear-gradient(145deg, rgba(13, 19, 33, 0.9), rgba(29, 45, 80, 0.7));
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 24px;
      padding: 2.5rem;
      backdrop-filter: blur(20px);
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
    }

    .form-group {
      margin-bottom: 1.75rem;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--moonlight);
      margin-bottom: 0.75rem;
    }

    .label-icon {
      font-size: 1rem;
    }

    .form-input {
      width: 100%;
      padding: 1rem 1.25rem;
      background: rgba(255, 255, 255, 0.05);
      border: 2px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      color: var(--starlight);
      font-size: 1rem;
      transition: all 0.3s ease;
      outline: none;
    }

    .form-input::placeholder {
      color: rgba(255, 255, 255, 0.3);
    }

    .form-input:focus {
      border-color: var(--aurora-purple);
      background: rgba(255, 255, 255, 0.08);
      box-shadow: 0 0 20px rgba(196, 113, 237, 0.2);
    }

    .form-input.invalid {
      border-color: var(--error-red);
      background: rgba(255, 107, 107, 0.05);
    }

    .form-input::-webkit-calendar-picker-indicator {
      filter: invert(1);
      cursor: pointer;
    }

    .field-error {
      margin-top: 0.5rem;
      font-size: 0.85rem;
      color: var(--error-red);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .field-hint {
      margin-top: 0.5rem;
      font-size: 0.8rem;
      color: var(--cosmic-gray);
      font-style: italic;
    }

    .form-error {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: rgba(255, 107, 107, 0.1);
      border: 1px solid rgba(255, 107, 107, 0.3);
      border-radius: 12px;
      margin-bottom: 1.5rem;
      color: var(--error-red);
      font-size: 0.9rem;
    }

    .error-icon {
      font-size: 1.2rem;
    }

    .submit-btn {
      width: 100%;
      padding: 1.15rem 2rem;
      background: linear-gradient(135deg, var(--aurora-pink), var(--aurora-purple));
      border: none;
      border-radius: 12px;
      color: white;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .submit-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s ease;
    }

    .submit-btn:hover:not(:disabled)::before {
      left: 100%;
    }

    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(196, 113, 237, 0.4);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-content, .btn-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .btn-icon {
      font-size: 1.2rem;
    }

    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .result-section {
      animation: fadeSlideUp 0.6s ease-out;
    }

    @keyframes fadeSlideUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .result-card {
      background: linear-gradient(145deg, rgba(13, 19, 33, 0.95), rgba(29, 45, 80, 0.85));
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 24px;
      padding: 2.5rem;
      backdrop-filter: blur(20px);
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
    }

    .result-header {
      text-align: center;
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .success-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: rgba(81, 207, 102, 0.15);
      border: 1px solid rgba(81, 207, 102, 0.3);
      border-radius: 50px;
      color: var(--success-green);
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }

    .badge-icon {
      font-weight: bold;
    }

    .result-title {
      font-family: 'Palatino Linotype', serif;
      font-size: 1.8rem;
      font-weight: 400;
      color: var(--starlight);
      margin: 0 0 0.75rem;
    }

    .result-meta {
      font-size: 0.95rem;
      color: var(--cosmic-gray);
      line-height: 1.6;
    }

    .location {
      color: var(--aurora-blue);
    }

    .big-three-result {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .sign-display {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1.5rem 1rem;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .sign-display:hover {
      background: rgba(255, 255, 255, 0.06);
      transform: translateY(-3px);
    }

    .sign-display.sun {
      border-color: rgba(255, 234, 167, 0.3);
    }

    .sign-display.moon {
      border-color: rgba(192, 192, 192, 0.3);
    }

    .sign-display.rising {
      border-color: rgba(255, 107, 157, 0.3);
    }

    .sign-icon-wrapper {
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.02));
      border-radius: 50%;
      margin-bottom: 0.75rem;
    }

    .sign-icon {
      font-size: 1.5rem;
    }

    .sign-display.sun .sign-icon {
      color: var(--stardust-gold);
    }

    .sign-display.moon .sign-icon {
      color: var(--moonlight);
    }

    .sign-display.rising .sign-icon {
      color: var(--aurora-pink);
    }

    .sign-details {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .sign-label {
      font-size: 0.75rem;
      color: var(--cosmic-gray);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 0.25rem;
    }

    .sign-value {
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--starlight);
    }

    .sign-degree {
      font-size: 0.8rem;
      color: var(--stardust-gold);
      margin-top: 0.25rem;
    }

    .zodiac-glyph {
      position: absolute;
      bottom: -10px;
      right: -5px;
      font-size: 4rem;
      opacity: 0.08;
      pointer-events: none;
    }

    .planets-result {
      margin-bottom: 2rem;
    }

    .planets-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1rem;
      font-weight: 500;
      color: var(--moonlight);
      margin: 0 0 1rem;
    }

    .header-icon {
      font-size: 1.2rem;
    }

    .planets-table {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }

    .planet-row {
      display: grid;
      grid-template-columns: 30px 70px 1fr 40px;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: rgba(255, 255, 255, 0.02);
      border-radius: 10px;
      transition: background 0.2s ease;
    }

    .planet-row:hover {
      background: rgba(255, 255, 255, 0.05);
    }

    .planet-symbol {
      font-size: 1.1rem;
      color: var(--aurora-purple);
    }

    .planet-name {
      font-size: 0.85rem;
      color: var(--cosmic-gray);
    }

    .planet-sign {
      font-size: 0.85rem;
      color: var(--starlight);
    }

    .planet-degree {
      font-size: 0.8rem;
      color: var(--stardust-gold);
      text-align: right;
    }

    .result-actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.85rem 1.5rem;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .action-btn.secondary {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: var(--moonlight);
    }

    .action-btn.secondary:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.25);
      transform: translateY(-2px);
    }

    @media (max-width: 768px) {
      .calculator-universe {
        padding: 1rem;
      }

      .chart-form, .result-card {
        padding: 1.5rem;
        border-radius: 20px;
      }

      .big-three-result {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .sign-display {
        flex-direction: row;
        padding: 1rem 1.25rem;
        gap: 1rem;
      }

      .sign-icon-wrapper {
        margin-bottom: 0;
      }

      .sign-details {
        align-items: flex-start;
        text-align: left;
        flex: 1;
      }

      .zodiac-glyph {
        font-size: 3rem;
        right: 10px;
        bottom: 5px;
      }

      .planets-table {
        grid-template-columns: 1fr;
      }

      .planet-row {
        grid-template-columns: 28px 60px 1fr 35px;
      }
    }

    @media (max-width: 400px) {
      .title {
        font-size: 1.5rem;
      }

      .form-input {
        padding: 0.85rem 1rem;
      }

      .submit-btn {
        padding: 1rem 1.5rem;
        font-size: 1rem;
      }
    }
  `]
})
export class Task2Component implements OnDestroy {
  chartForm: FormGroup;
  formState: FormState = 'idle';
  errorMessage = '';
  calculatedChart: ChartResult | null = null;
  maxDate: string;

  private readonly destroy$ = new Subject<void>();
  private readonly apiUrl = '/api';

  private readonly zodiacSymbols: Record<string, string> = {
    'Aries': '♈', 'Taurus': '♉', 'Gemini': '♊', 'Cancer': '♋',
    'Leo': '♌', 'Virgo': '♍', 'Libra': '♎', 'Scorpio': '♏',
    'Sagittarius': '♐', 'Capricorn': '♑', 'Aquarius': '♒', 'Pisces': '♓'
  };

  private readonly planetSymbols: Record<string, string> = {
    'sun': '☉', 'moon': '☽', 'mercury': '☿', 'venus': '♀', 'mars': '♂',
    'jupiter': '♃', 'saturn': '♄', 'uranus': '♅', 'neptune': '♆', 'pluto': '♇'
  };

  constructor(
    private readonly fb: FormBuilder,
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.maxDate = new Date().toISOString().split('T')[0];

    this.chartForm = this.fb.group({
      birthDate: ['', [Validators.required]],
      birthTime: ['', [
        Validators.required,
        Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      ]],
      birthLocation: ['', [
        Validators.required,
        Validators.minLength(3)
      ]]
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.chartForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    this.chartForm.markAllAsTouched();

    if (this.chartForm.invalid) {
      return;
    }

    this.formState = 'submitting';
    this.errorMessage = '';
    this.cdr.markForCheck();

    const formData = this.chartForm.value;

    this.http.post<ApiResponse>(`${this.apiUrl}/charts/calculate`, formData)
      .pipe(
        takeUntil(this.destroy$),
        catchError((error: HttpErrorResponse) => {
          this.handleError(error);
          return of(null);
        }),
        finalize(() => this.cdr.markForCheck())
      )
      .subscribe(response => {
        if (response?.success && response.data) {
          this.calculatedChart = response.data;
          this.formState = 'success';
          this.chartForm.reset();
        } else if (response === null) {
        } else {
          this.errorMessage = response?.error || 'Failed to calculate chart. Please try again.';
          this.formState = 'error';
        }
        this.cdr.markForCheck();
      });
  }

  private handleError(error: HttpErrorResponse): void {
    if (error.status === 0) {
      this.errorMessage = 'Cannot connect to the cosmic server. Please ensure the backend is running.';
    } else if (error.status === 400) {
      if (error.error?.errors && Array.isArray(error.error.errors)) {
        this.errorMessage = error.error.errors.map((e: any) => e.msg).join('. ');
      } else {
        this.errorMessage = error.error?.error || 'Invalid input. Please check your entries.';
      }
    } else if (error.status >= 500) {
      this.errorMessage = 'The celestial server encountered an error. Please try again.';
    } else {
      this.errorMessage = error.error?.error || 'An unexpected error occurred.';
    }
    this.formState = 'error';
  }

  resetAndNew(): void {
    this.calculatedChart = null;
    this.formState = 'idle';
    this.errorMessage = '';
    this.cdr.markForCheck();
  }

  getZodiacSymbol(sign: string): string {
    return this.zodiacSymbols[sign] || '★';
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  getPlanetsList(chart: ChartResult): Array<{
    key: string;
    name: string;
    symbol: string;
    data: Planet;
  }> {
    const planets: Array<{ key: string; name: string; symbol: string; data: Planet }> = [];
    const planetKeys = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] as const;

    for (const key of planetKeys) {
      const planetData = chart.planets[key];
      if (planetData) {
        planets.push({
          key,
          name: key.charAt(0).toUpperCase() + key.slice(1),
          symbol: this.planetSymbols[key],
          data: planetData
        });
      }
    }

    return planets;
  }
}
