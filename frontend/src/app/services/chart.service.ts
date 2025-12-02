import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Planet {
    sign: string;
    degree: number;
}

export interface Chart {
    _id: string;
    id?: number;
    name: string;
    birthDate: string;
    birthTime: string;
    birthLocation: string;
    latitude?: number;
    longitude?: number;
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
    isPublic?: boolean;
    createdBy?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CalculateChartRequest {
    birthDate: string;
    birthTime: string;
    birthLocation: string;
    latitude?: number;
    longitude?: number;
    notes?: string;
}

export interface ChartsResponse {
    success: boolean;
    count: number;
    total: number;
    page: number;
    pages: number;
    data: Chart[];
}

export interface ChartResponse {
    success: boolean;
    data: Chart;
    error?: string;
}

export interface InitResponse {
    success: boolean;
    message: string;
    data: {
        timestamp: string;
        database: {
            connected: boolean;
            status: string;
            error?: string;
        };
        charts: {
            count: number;
            seeded: boolean;
        };
        server: {
            status: string;
            environment: string;
            port: number;
        };
    };
}

@Injectable({
    providedIn: 'root'
})
export class ChartService {
    private readonly apiUrl = '/api';

    constructor(private readonly http: HttpClient) { }

    getAllCharts(params?: {
        page?: number;
        limit?: number;
        sunSign?: string;
        isPublic?: boolean;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    }): Observable<ChartsResponse> {
        return this.http.get<ChartsResponse>(`${this.apiUrl}/charts`, { params: params as any });
    }

    getChartById(id: string): Observable<ChartResponse> {
        return this.http.get<ChartResponse>(`${this.apiUrl}/charts/${id}`);
    }

    calculateChart(request: CalculateChartRequest): Observable<ChartResponse> {
        return this.http.post<ChartResponse>(`${this.apiUrl}/charts/calculate`, request);
    }

    getChartsBySign(sign: string): Observable<ChartsResponse> {
        return this.http.get<ChartsResponse>(`${this.apiUrl}/charts/sign/${sign}`);
    }

    getStatistics(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/charts/stats/summary`);
    }

    initializeProject(): Observable<InitResponse> {
        return this.http.get<InitResponse>(`${this.apiUrl}/init`);
    }
}
