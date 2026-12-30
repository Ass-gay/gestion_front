
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  StockEntry,
  StockEntryPayload
} from '../models/stock-entry.model';

@Injectable({
  providedIn: 'root'
})
export class StockService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/stock-entries`;

  getAll(productId?: number): Observable<StockEntry[]> {
    let params = new HttpParams();

    if (productId) {
      params = params.set('product_id', productId);
    }

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      map(response => {
        const result = response.data?.data ?? response.data ?? response;
        return Array.isArray(result) ? result : [];
      })
    );
  }

  create(payload: StockEntryPayload): Observable<any> {
    return this.http.post(this.apiUrl, payload);
  }
}
