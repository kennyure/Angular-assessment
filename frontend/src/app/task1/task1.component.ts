import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Subject, takeUntil, finalize, catchError, of } from 'rxjs';

interface Planet {
  sign: string;
  degree: number;
}

interface PlanetInfo {
  key: string;
  name: string;
  symbol: string;
  data: Planet;
}

interface Chart {
  _id: string;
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
  isPublic?: boolean;
  notes?: string;
  createdAt?: string;
}

interface ApiResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: Chart[];
}

type LoadingState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-task1',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="charts-universe">
      <div class="cosmic-bg">
        <div class="stars"></div>
        <div class="stars stars-2"></div>
        <div class="stars stars-3"></div>
      </div>

      <header class="charts-header">
        <div class="header-content">
          <h1 class="title">
            <span class="title-icon">✧</span>
            Celestial Charts
            <span class="title-icon">✧</span>
          </h1>
          <p class="subtitle">Explore the cosmic blueprints of the universe</p>
        </div>
      </header>

      <ng-container *ngIf="loadingState === 'loading'">
        <div class="loading-container">
          <div class="celestial-loader">
            <div class="orbit orbit-1">
              <div class="planet"></div>
            </div>
            <div class="orbit orbit-2">
              <div class="planet"></div>
            </div>
            <div class="orbit orbit-3">
              <div class="planet"></div>
            </div>
            <div class="sun-core"></div>
          </div>
          <p class="loading-text">Aligning the celestial bodies...</p>
        </div>
      </ng-container>

      <ng-container *ngIf="loadingState === 'error'">
        <div class="error-container">
          <div class="error-icon">☽</div>
          <h2 class="error-title">Cosmic Interference Detected</h2>
          <p class="error-message">{{ errorMessage }}</p>
          <button class="retry-btn" (click)="fetchCharts()">
            <span class="btn-icon">↻</span>
            Realign & Retry
          </button>
        </div>
      </ng-container>

      <ng-container *ngIf="loadingState === 'success' && charts.length === 0">
        <div class="empty-container">
          <div class="empty-icon">☆</div>
          <h2 class="empty-title">The Cosmos Awaits</h2>
          <p class="empty-message">No charts have been cast yet. The stars are waiting to reveal their secrets.</p>
        </div>
      </ng-container>

      <ng-container *ngIf="loadingState === 'success' && charts.length > 0">
        <div class="charts-meta">
          <span class="chart-count">
            <span class="count-number">{{ charts.length }}</span>
            celestial {{ charts.length === 1 ? 'chart' : 'charts' }} discovered
          </span>
        </div>

        <div class="charts-grid">
          <article 
            *ngFor="let chart of charts; trackBy: trackByChartId" 
            class="chart-card"
            [attr.data-element]="getElement(chart.sunSign)"
          >
            <header class="card-header">
              <div class="zodiac-badge" [attr.data-sign]="chart.sunSign.toLowerCase()">
                <span class="zodiac-symbol">{{ getZodiacSymbol(chart.sunSign) }}</span>
              </div>
              <div class="card-title-group">
                <h2 class="chart-name">{{ chart.name }}</h2>
                <time class="birth-date">{{ formatDate(chart.birthDate) }}</time>
              </div>
            </header>

            <section class="birth-details">
              <div class="detail-item">
                <span class="detail-icon">⏰</span>
                <span class="detail-value">{{ chart.birthTime }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-icon">📍</span>
                <span class="detail-value">{{ chart.birthLocation }}</span>
              </div>
            </section>

            <section class="big-three">
              <div class="sign-card sun">
                <span class="sign-label">☉ Sun</span>
                <span class="sign-value">{{ chart.sunSign }}</span>
                <span class="sign-degree">{{ chart.planets.sun.degree }}°</span>
              </div>
              <div class="sign-card moon">
                <span class="sign-label">☽ Moon</span>
                <span class="sign-value">{{ chart.moonSign }}</span>
                <span class="sign-degree">{{ chart.planets.moon.degree }}°</span>
              </div>
              <div class="sign-card rising">
                <span class="sign-label">↑ Rising</span>
                <span class="sign-value">{{ chart.risingSign }}</span>
              </div>
            </section>

            <section class="planets-section">
              <h3 class="planets-title">Planetary Positions</h3>
              <div class="planets-grid">
                <div 
                  *ngFor="let planet of getPlanetsList(chart)" 
                  class="planet-item"
                  [title]="planet.name + ' in ' + planet.data.sign"
                >
                  <span class="planet-symbol">{{ planet.symbol }}</span>
                  <span class="planet-name">{{ planet.name }}</span>
                  <span class="planet-position">
                    {{ planet.data.sign }} {{ planet.data.degree }}°
                  </span>
                </div>
              </div>
            </section>

            <footer *ngIf="chart.notes" class="card-footer">
              <p class="chart-notes">{{ chart.notes }}</p>
            </footer>
          </article>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    :host {
      --cosmic-black: #0a0a0f;
      --cosmic-purple: #1a1a2e;
      --cosmic-indigo: #16213e;
      --nebula-pink: #e94560;
      --nebula-purple: #7b2cbf;
      --nebula-blue: #3a86ff;
      --star-gold: #ffd700;
      --star-silver: #c0c0c0;
      --cosmic-white: #f8f9fa;
      --cosmic-gray: #adb5bd;
      --fire-primary: #ff6b35;
      --fire-secondary: #f7931e;
      --earth-primary: #2d6a4f;
      --earth-secondary: #40916c;
      --air-primary: #48cae4;
      --air-secondary: #90e0ef;
      --water-primary: #5390d9;
      --water-secondary: #7400b8;
      display: block;
      min-height: 100vh;
    }

    .charts-universe {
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
      background: radial-gradient(ellipse at bottom, var(--cosmic-indigo) 0%, var(--cosmic-black) 100%);
      z-index: -1;
    }

    .stars {
      position: absolute;
      width: 100%;
      height: 100%;
      background-image: 
        radial-gradient(2px 2px at 20px 30px, var(--cosmic-white), transparent),
        radial-gradient(2px 2px at 40px 70px, var(--star-silver), transparent),
        radial-gradient(1px 1px at 90px 40px, var(--cosmic-white), transparent),
        radial-gradient(2px 2px at 160px 120px, var(--star-gold), transparent),
        radial-gradient(1px 1px at 230px 80px, var(--cosmic-white), transparent),
        radial-gradient(2px 2px at 300px 150px, var(--star-silver), transparent),
        radial-gradient(1px 1px at 370px 60px, var(--cosmic-white), transparent),
        radial-gradient(2px 2px at 450px 200px, var(--star-gold), transparent);
      background-size: 500px 500px;
      animation: twinkle 8s ease-in-out infinite;
    }

    .stars-2 {
      background-position: 50px 100px;
      animation-delay: -2s;
      opacity: 0.7;
    }

    .stars-3 {
      background-position: 150px 50px;
      animation-delay: -4s;
      opacity: 0.5;
    }

    @keyframes twinkle {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .charts-header {
      text-align: center;
      margin-bottom: 3rem;
      position: relative;
      z-index: 1;
    }

    .header-content {
      padding: 2rem;
    }

    .title {
      font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, serif;
      font-size: clamp(2rem, 5vw, 3.5rem);
      font-weight: 300;
      color: var(--cosmic-white);
      letter-spacing: 0.15em;
      margin: 0;
      text-shadow: 0 0 30px rgba(233, 69, 96, 0.5);
    }

    .title-icon {
      display: inline-block;
      color: var(--star-gold);
      animation: sparkle 2s ease-in-out infinite;
    }

    .title-icon:last-child {
      animation-delay: 1s;
    }

    @keyframes sparkle {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.8); }
    }

    .subtitle {
      font-size: 1.1rem;
      color: var(--cosmic-gray);
      margin-top: 0.5rem;
      font-style: italic;
      letter-spacing: 0.05em;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 50vh;
    }

    .celestial-loader {
      position: relative;
      width: 150px;
      height: 150px;
    }

    .sun-core {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 30px;
      height: 30px;
      background: radial-gradient(circle, var(--star-gold), var(--fire-primary));
      border-radius: 50%;
      box-shadow: 0 0 30px var(--star-gold), 0 0 60px var(--fire-primary);
    }

    .orbit {
      position: absolute;
      top: 50%;
      left: 50%;
      border: 1px dashed rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      animation: rotate linear infinite;
    }

    .orbit-1 {
      width: 60px;
      height: 60px;
      margin: -30px 0 0 -30px;
      animation-duration: 2s;
    }

    .orbit-2 {
      width: 100px;
      height: 100px;
      margin: -50px 0 0 -50px;
      animation-duration: 3s;
    }

    .orbit-3 {
      width: 140px;
      height: 140px;
      margin: -70px 0 0 -70px;
      animation-duration: 4s;
    }

    .planet {
      position: absolute;
      top: -4px;
      left: 50%;
      transform: translateX(-50%);
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--nebula-blue);
      box-shadow: 0 0 10px var(--nebula-blue);
    }

    .orbit-2 .planet {
      background: var(--nebula-purple);
      box-shadow: 0 0 10px var(--nebula-purple);
    }

    .orbit-3 .planet {
      background: var(--nebula-pink);
      box-shadow: 0 0 10px var(--nebula-pink);
    }

    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .loading-text {
      margin-top: 2rem;
      color: var(--cosmic-gray);
      font-size: 1rem;
      letter-spacing: 0.1em;
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .error-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 50vh;
      text-align: center;
      padding: 2rem;
    }

    .error-icon {
      font-size: 4rem;
      color: var(--nebula-pink);
      animation: float 3s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }

    .error-title {
      font-family: 'Palatino Linotype', serif;
      font-size: 1.8rem;
      color: var(--cosmic-white);
      margin: 1rem 0 0.5rem;
    }

    .error-message {
      color: var(--cosmic-gray);
      margin-bottom: 1.5rem;
      max-width: 400px;
    }

    .retry-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, var(--nebula-purple), var(--nebula-pink));
      color: white;
      border: none;
      border-radius: 50px;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(123, 44, 191, 0.4);
    }

    .retry-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(123, 44, 191, 0.6);
    }

    .btn-icon {
      font-size: 1.2rem;
    }

    .empty-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 50vh;
      text-align: center;
      padding: 2rem;
    }

    .empty-icon {
      font-size: 4rem;
      color: var(--star-gold);
      animation: float 3s ease-in-out infinite;
    }

    .empty-title {
      font-family: 'Palatino Linotype', serif;
      font-size: 1.8rem;
      color: var(--cosmic-white);
      margin: 1rem 0 0.5rem;
    }

    .empty-message {
      color: var(--cosmic-gray);
      max-width: 400px;
    }

    .charts-meta {
      text-align: center;
      margin-bottom: 2rem;
    }

    .chart-count {
      display: inline-block;
      padding: 0.5rem 1.5rem;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 50px;
      color: var(--cosmic-gray);
      font-size: 0.9rem;
      backdrop-filter: blur(10px);
    }

    .count-number {
      color: var(--star-gold);
      font-weight: 600;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .chart-card {
      position: relative;
      background: linear-gradient(145deg, rgba(26, 26, 46, 0.9), rgba(22, 33, 62, 0.9));
      border-radius: 20px;
      padding: 1.5rem;
      border: 1px solid rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }

    .chart-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, transparent, var(--nebula-purple), var(--nebula-pink), transparent);
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .chart-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
      border-color: rgba(255, 255, 255, 0.2);
    }

    .chart-card:hover::before {
      opacity: 1;
    }

    .chart-card[data-element="fire"] {
      --element-color: var(--fire-primary);
    }

    .chart-card[data-element="earth"] {
      --element-color: var(--earth-primary);
    }

    .chart-card[data-element="air"] {
      --element-color: var(--air-primary);
    }

    .chart-card[data-element="water"] {
      --element-color: var(--water-primary);
    }

    .card-header {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }

    .zodiac-badge {
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--element-color, var(--nebula-purple)), rgba(255, 255, 255, 0.1));
      border-radius: 12px;
      flex-shrink: 0;
    }

    .zodiac-symbol {
      font-size: 1.5rem;
    }

    .card-title-group {
      flex: 1;
      min-width: 0;
    }

    .chart-name {
      font-family: 'Palatino Linotype', serif;
      font-size: 1.25rem;
      font-weight: 500;
      color: var(--cosmic-white);
      margin: 0 0 0.25rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .birth-date {
      font-size: 0.85rem;
      color: var(--cosmic-gray);
    }

    .birth-details {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.25rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: var(--cosmic-gray);
    }

    .detail-icon {
      font-size: 0.9rem;
    }

    .big-three {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
      margin-bottom: 1.25rem;
    }

    .sign-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.75rem 0.5rem;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.05);
      transition: all 0.3s ease;
    }

    .sign-card:hover {
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(255, 255, 255, 0.1);
    }

    .sign-card.sun {
      border-color: rgba(255, 215, 0, 0.3);
    }

    .sign-card.moon {
      border-color: rgba(192, 192, 192, 0.3);
    }

    .sign-card.rising {
      border-color: rgba(233, 69, 96, 0.3);
    }

    .sign-label {
      font-size: 0.75rem;
      color: var(--cosmic-gray);
      margin-bottom: 0.25rem;
    }

    .sign-value {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--cosmic-white);
    }

    .sign-degree {
      font-size: 0.75rem;
      color: var(--star-gold);
      margin-top: 0.15rem;
    }

    .planets-section {
      margin-bottom: 1rem;
    }

    .planets-title {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--cosmic-gray);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin: 0 0 0.75rem;
    }

    .planets-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
    }

    .planet-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem;
      background: rgba(255, 255, 255, 0.02);
      border-radius: 8px;
      transition: background 0.2s ease;
    }

    .planet-item:hover {
      background: rgba(255, 255, 255, 0.05);
    }

    .planet-symbol {
      font-size: 1rem;
      width: 24px;
      text-align: center;
    }

    .planet-name {
      font-size: 0.75rem;
      color: var(--cosmic-gray);
      width: 55px;
    }

    .planet-position {
      font-size: 0.75rem;
      color: var(--cosmic-white);
      flex: 1;
      text-align: right;
    }

    .card-footer {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .chart-notes {
      font-size: 0.85rem;
      color: var(--cosmic-gray);
      font-style: italic;
      margin: 0;
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      .charts-universe {
        padding: 1rem;
      }

      .charts-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .big-three {
        grid-template-columns: repeat(3, 1fr);
        gap: 0.5rem;
      }

      .sign-card {
        padding: 0.5rem 0.25rem;
      }

      .sign-value {
        font-size: 0.8rem;
      }

      .planets-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 400px) {
      .card-header {
        flex-direction: column;
        align-items: center;
        text-align: center;
      }

      .birth-details {
        justify-content: center;
      }
    }
  `]
})
export class Task1Component implements OnInit, OnDestroy {
  charts: Chart[] = [];
  loadingState: LoadingState = 'idle';
  errorMessage = '';

  private readonly destroy$ = new Subject<void>();
  private readonly apiUrl = '/api';

  private readonly zodiacSymbols: Record<string, string> = {
    'Aries': '♈',
    'Taurus': '♉',
    'Gemini': '♊',
    'Cancer': '♋',
    'Leo': '♌',
    'Virgo': '♍',
    'Libra': '♎',
    'Scorpio': '♏',
    'Sagittarius': '♐',
    'Capricorn': '♑',
    'Aquarius': '♒',
    'Pisces': '♓'
  };

  private readonly planetSymbols: Record<string, string> = {
    'sun': '☉',
    'moon': '☽',
    'mercury': '☿',
    'venus': '♀',
    'mars': '♂',
    'jupiter': '♃',
    'saturn': '♄',
    'uranus': '♅',
    'neptune': '♆',
    'pluto': '♇'
  };

  private readonly elementMap: Record<string, string> = {
    'Aries': 'fire', 'Leo': 'fire', 'Sagittarius': 'fire',
    'Taurus': 'earth', 'Virgo': 'earth', 'Capricorn': 'earth',
    'Gemini': 'air', 'Libra': 'air', 'Aquarius': 'air',
    'Cancer': 'water', 'Scorpio': 'water', 'Pisces': 'water'
  };

  constructor(
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchCharts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetchCharts(): void {
    this.loadingState = 'loading';
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.http.get<ApiResponse>(`${this.apiUrl}/charts`)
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
          this.charts = response.data;
          this.loadingState = 'success';
        } else if (response === null) {
        } else {
          this.errorMessage = 'Unexpected response format from the cosmic realm';
          this.loadingState = 'error';
        }
        this.cdr.markForCheck();
      });
  }

  private handleError(error: HttpErrorResponse): void {
    if (error.status === 0) {
      this.errorMessage = 'Unable to connect to the celestial server. Please ensure the backend is running.';
    } else if (error.status === 404) {
      this.errorMessage = 'The requested star charts could not be found in this dimension.';
    } else if (error.status >= 500) {
      this.errorMessage = 'The cosmic server is experiencing turbulence. Please try again later.';
    } else {
      this.errorMessage = error.error?.message || 'An unknown disturbance in the cosmic field occurred.';
    }
    this.loadingState = 'error';
  }

  trackByChartId(index: number, chart: Chart): string {
    return chart._id || String(index);
  }

  getZodiacSymbol(sign: string): string {
    return this.zodiacSymbols[sign] || '★';
  }

  getElement(sign: string): string {
    return this.elementMap[sign] || 'fire';
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  getPlanetsList(chart: Chart): PlanetInfo[] {
    const planets: PlanetInfo[] = [];
    const planetKeys = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] as const;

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
