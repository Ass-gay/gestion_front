
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Sale, SalePayload } from '../models/sale.model';

@Injectable({
  providedIn: 'root'
})
export class SaleService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/sales`;

  getAll(): Observable<Sale[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => {
        const result = response.data?.data ?? response.data ?? response;
        return Array.isArray(result) ? result : [];
      })
    );
  }

  getById(id: number): Observable<Sale> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data ?? response)
    );
  }

  create(payload: SalePayload): Observable<any> {
    return this.http.post(this.apiUrl, payload);
  }
}
