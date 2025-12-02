import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChartService } from './services/chart.service';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
    template: `
    <div class="app-container">
      <header class="app-header">
        <div class="header-bg">
          <div class="stars-small"></div>
          <div class="stars-medium"></div>
        </div>
        <div class="header-content">
          <div class="brand">
            <span class="brand-icon">✧</span>
            <h1 class="brand-name">Terri Quintel Astrology</h1>
          </div>
          <nav class="nav">
            <a routerLink="/task1" routerLinkActive="active" class="nav-link">
              <span class="nav-icon">☽</span>
              <span class="nav-text">Chart Gallery</span>
            </a>
            <a routerLink="/task2" routerLinkActive="active" class="nav-link">
              <span class="nav-icon">✨</span>
              <span class="nav-text">Calculator</span>
            </a>
          </nav>
        </div>
      </header>
      
      <div *ngIf="isInitializing" class="init-overlay">
        <div class="init-content">
          <div class="init-spinner"></div>
          <p class="init-text">Connecting to the cosmos...</p>
        </div>
      </div>
      
      <div *ngIf="initError && !isInitializing" class="init-warning">
        <span class="warning-icon">⚠️</span>
        <span class="warning-text">{{ initError }}</span>
      </div>
      
      <main class="app-main">
        <router-outlet></router-outlet>
      </main>
      
      <footer class="app-footer">
        <p>✧ Crafted with cosmic energy ✧</p>
      </footer>
    </div>
  `,
    styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #0a0a0f;
    }

    .app-header {
      position: relative;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      padding: 0;
      overflow: hidden;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .header-bg {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      overflow: hidden;
      pointer-events: none;
    }

    .stars-small,
    .stars-medium {
      position: absolute;
      width: 100%;
      height: 100%;
      background-repeat: repeat;
    }

    .stars-small {
      background-image: 
        radial-gradient(1px 1px at 50px 20px, #fff, transparent),
        radial-gradient(1px 1px at 150px 40px, #fff, transparent),
        radial-gradient(1px 1px at 250px 15px, #fff, transparent),
        radial-gradient(1px 1px at 350px 50px, #fff, transparent),
        radial-gradient(1px 1px at 450px 30px, #fff, transparent);
      background-size: 500px 100px;
      opacity: 0.6;
    }

    .stars-medium {
      background-image: 
        radial-gradient(2px 2px at 100px 35px, #ffd700, transparent),
        radial-gradient(2px 2px at 300px 25px, #fff, transparent),
        radial-gradient(2px 2px at 500px 55px, #ffd700, transparent);
      background-size: 600px 100px;
      opacity: 0.8;
    }

    .header-content {
      position: relative;
      max-width: 1400px;
      margin: 0 auto;
      padding: 1.25rem 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .brand-icon {
      font-size: 1.5rem;
      color: #ffd700;
      animation: twinkle 3s ease-in-out infinite;
    }

    @keyframes twinkle {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.6; transform: scale(0.95); }
    }

    .brand-name {
      font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, serif;
      font-size: 1.4rem;
      font-weight: 400;
      color: #f8f9fa;
      letter-spacing: 0.05em;
      margin: 0;
    }

    .nav {
      display: flex;
      gap: 0.5rem;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1.25rem;
      color: rgba(255, 255, 255, 0.7);
      text-decoration: none;
      border-radius: 8px;
      transition: all 0.3s ease;
      font-size: 0.95rem;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid transparent;
    }

    .nav-link:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.1);
    }

    .nav-link.active {
      color: #fff;
      background: linear-gradient(135deg, rgba(123, 44, 191, 0.3), rgba(233, 69, 96, 0.3));
      border-color: rgba(233, 69, 96, 0.4);
    }

    .nav-icon {
      font-size: 1rem;
    }

    .init-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(10, 10, 15, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .init-content {
      text-align: center;
    }

    .init-spinner {
      width: 50px;
      height: 50px;
      margin: 0 auto 1rem;
      border: 3px solid rgba(123, 44, 191, 0.2);
      border-top-color: #7b2cbf;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .init-text {
      color: #adb5bd;
      font-size: 1rem;
    }

    .init-warning {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 0.75rem 1.5rem;
      background: rgba(255, 193, 7, 0.1);
      border-bottom: 1px solid rgba(255, 193, 7, 0.3);
      color: #ffc107;
      font-size: 0.9rem;
    }

    .app-main {
      flex: 1;
      width: 100%;
    }

    .app-footer {
      padding: 1.5rem;
      text-align: center;
      color: rgba(255, 255, 255, 0.3);
      font-size: 0.85rem;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
    }

    @media (max-width: 600px) {
      .header-content {
        padding: 1rem;
        justify-content: center;
      }

      .brand-name {
        font-size: 1.2rem;
      }

      .nav {
        width: 100%;
        justify-content: center;
      }

      .nav-link {
        padding: 0.5rem 1rem;
        font-size: 0.9rem;
      }

      .nav-text {
        display: none;
      }

      .nav-icon {
        font-size: 1.2rem;
      }
    }
  `]
})
export class AppComponent implements OnInit {
    title = 'Terri Quintel Astrology Assessment';
    isInitializing = true;
    initError: string | null = null;

    constructor(private chartService: ChartService) { }

    ngOnInit() {
        this.initializeProject();
    }

    initializeProject() {
        this.isInitializing = true;
        this.chartService.initializeProject().subscribe({
            next: (response) => {
                this.isInitializing = false;
                console.log('Project initialized:', response);

                if (!response.success) {
                    this.initError = response.message || 'Initialization completed with warnings';
                }

                if (response.data) {
                    console.log('Database:', response.data.database);
                    console.log('Charts:', response.data.charts);
                }
            },
            error: (error) => {
                this.isInitializing = false;
                this.initError = 'Failed to initialize project. Please check backend connection.';
                console.error('Initialization error:', error);
            }
        });
    }
}
