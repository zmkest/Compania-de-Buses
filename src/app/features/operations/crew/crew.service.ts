import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { SILENT_ERRORS } from '../../../core/http/error.interceptor';
import { PaginatedResponse, SortOrder } from '../../../core/http/paginated';
import { CreateCrewMemberDto, CrewMember, ECrewPosition, ECrewStatus } from './crew.dto';

export type CrewSortBy = 'createdAt' | 'name' | 'licenseExpiresAt';

export interface CrewQuery {
  page: number;
  limit: number;
  search: string;
  position: ECrewPosition | null;
  status: ECrewStatus | null;
  sortBy: CrewSortBy;
  order: SortOrder;
}

@Injectable({
  providedIn: 'root'
})
export class CrewService {
  private readonly apiUrl = `${environment.apiUrl}/crew`;
  private readonly http = inject(HttpClient);
  private readonly context = new HttpContext().set(SILENT_ERRORS, true);

  getAll({ page, limit, search, position, status, sortBy, order }: CrewQuery): Observable<PaginatedResponse<CrewMember>> {
    let params = new HttpParams().set('page', page).set('limit', limit).set('sortBy', sortBy).set('order', order);
    if (search) {
      params = params.set('search', search);
    }
    if (position) {
      params = params.set('position', position);
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<PaginatedResponse<CrewMember>>(this.apiUrl, { params, context: this.context });
  }

  create(data: CreateCrewMemberDto): Observable<CrewMember> {
    return this.http.post<CrewMember>(this.apiUrl, data, { context: this.context });
  }
}
