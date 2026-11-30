import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { SILENT_ERRORS } from '../../../core/http/error.interceptor';
import { PaginatedResponse, SortOrder } from '../../../core/http/paginated';
import { CreateTripDto, ETripStatus, GenerateTripsDto, GenerateTripsResult, TripDetail, TripManifest, TripResponse, TripSeatMap, TripStatusStats, UpdateTripDto } from './trip.dto';

export type TripSortBy = 'id' | 'scheduledDeparture' | 'price';

export interface TripQuery {
  page: number;
  limit: number;
  routeId: number | null;
  busPlate: string;
  status: ETripStatus | null;
  from: string | null;
  to: string | null;
  unassigned: boolean | null;
  sortBy: TripSortBy;
  order: SortOrder;
}

export type AssignedTripSortBy = 'id' | 'scheduledDeparture';

export interface AssignedTripQuery {
  page: number;
  limit: number;
  status: ETripStatus | null;
  sortBy: AssignedTripSortBy;
  order: SortOrder;
}

@Injectable({
  providedIn: 'root'
})
export class TripsService {
  private readonly apiUrl = `${environment.apiUrl}/trips`;
  private readonly http = inject(HttpClient);
  private readonly context = new HttpContext().set(SILENT_ERRORS, true);

  getAll({ page, limit, routeId, busPlate, status, from, to, unassigned, sortBy, order }: TripQuery): Observable<PaginatedResponse<TripResponse>> {
    let params = new HttpParams().set('page', page).set('limit', limit).set('sortBy', sortBy).set('order', order);
    if (routeId) {
      params = params.set('routeId', routeId);
    }
    if (busPlate) {
      params = params.set('busPlate', busPlate);
    }
    if (status) {
      params = params.set('status', status);
    }
    if (from) {
      params = params.set('from', from);
    }
    if (to) {
      params = params.set('to', to);
    }
    if (unassigned !== null) {
      params = params.set('unassigned', unassigned);
    }
    return this.http.get<PaginatedResponse<TripResponse>>(this.apiUrl, { params, context: this.context });
  }

  getAssigned({ page, limit, status, sortBy, order }: AssignedTripQuery): Observable<PaginatedResponse<TripResponse>> {
    let params = new HttpParams().set('page', page).set('limit', limit).set('sortBy', sortBy).set('order', order);
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<PaginatedResponse<TripResponse>>(`${this.apiUrl}/assigned`, { params, context: this.context });
  }

  getById(id: number): Observable<TripDetail> {
    return this.http.get<TripDetail>(`${this.apiUrl}/${id}`, { context: this.context });
  }

  getStatusStats(): Observable<TripStatusStats> {
    return this.http.get<TripStatusStats>(`${this.apiUrl}/count/status`, { context: this.context });
  }

  getSeatMap(id: number): Observable<TripSeatMap> {
    return this.http.get<TripSeatMap>(`${this.apiUrl}/${id}/seats`, { context: this.context });
  }

  getManifest(id: number): Observable<TripManifest> {
    return this.http.get<TripManifest>(`${this.apiUrl}/${id}/manifest`, { context: this.context });
  }

  create(data: CreateTripDto): Observable<TripResponse> {
    return this.http.post<TripResponse>(this.apiUrl, data, { context: this.context });
  }

  generate(data: GenerateTripsDto): Observable<GenerateTripsResult> {
    return this.http.post<GenerateTripsResult>(`${this.apiUrl}/generate`, data, { context: this.context });
  }

  update(id: number, data: UpdateTripDto): Observable<TripResponse> {
    return this.http.patch<TripResponse>(`${this.apiUrl}/${id}`, data, { context: this.context });
  }

  start(id: number): Observable<TripDetail> {
    return this.http.patch<TripDetail>(`${this.apiUrl}/${id}/start`, null, { context: this.context });
  }

  complete(id: number): Observable<TripDetail> {
    return this.http.patch<TripDetail>(`${this.apiUrl}/${id}/complete`, null, { context: this.context });
  }

  cancel(id: number): Observable<TripDetail> {
    return this.http.patch<TripDetail>(`${this.apiUrl}/${id}/cancel`, null, { context: this.context });
  }
}
