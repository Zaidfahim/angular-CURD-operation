import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError, retry, shareReplay } from 'rxjs';
import { environment } from 'src/environments/environment';

import {
  Accessory,
  AccessoryQueryParams,
  CreateAccessoryRequest,
  PaginatedResponse
} from '../models/accessory.interface';

type CacheEntry = { ts: number; obs$: Observable<PaginatedResponse<Accessory>> };

@Injectable({ providedIn: 'root' })
export class AccessoryService {
  private http = inject(HttpClient);
  private base = `${environment.apiBase}/accessories`;

  // cache
  private readonly CACHE_TTL_MS = 60_000; // 1 minute
  private cache = new Map<string, CacheEntry>();

  private key(p: AccessoryQueryParams): string {
    return JSON.stringify(p);
  }

  // --- GET all with caching ---
  getAll(
    p: AccessoryQueryParams,
    forceRefresh = false
  ): Observable<PaginatedResponse<Accessory>> {
    const key = this.key(p);

    const cached = this.cache.get(key);
    const fresh = !!cached && Date.now() - cached.ts < this.CACHE_TTL_MS;

    if (!forceRefresh && fresh) {
      return cached!.obs$;
    }
    if (forceRefresh || (cached && !fresh)) {
      this.cache.delete(key);
    }

    let params = new HttpParams()
      .set('page', String(p.page))
      .set('pageSize', String(p.pageSize));
    if (p.search)  params = params.set('search', p.search);
    if (p.sortBy)  params = params.set('sortBy', String(p.sortBy));
    if (p.sortDir) params = params.set('sortDir', p.sortDir);

    const obs$ = this.http
      .get<PaginatedResponse<Accessory>>(this.base, { params })
      .pipe(
        retry(1),
        shareReplay({ bufferSize: 1, refCount: true }),
        catchError(err => {
          this.cache.delete(key);
          return this.handle(err);
        })
      );

    this.cache.set(key, { ts: Date.now(), obs$ });
    return obs$;
  }

  getById(id: string): Observable<Accessory> {
    return this.http.get<Accessory>(`${this.base}/${id}`).pipe(
      retry(1),
      catchError(this.handle)
    );
  }

  create(req: CreateAccessoryRequest): Observable<Accessory> {
    this.clearCache();
    return this.http.post<Accessory>(this.base, req).pipe(catchError(this.handle));
  }

  update(id: string, req: CreateAccessoryRequest): Observable<Accessory> {
    this.clearCache();
    return this.http.put<Accessory>(`${this.base}/${id}`, req).pipe(catchError(this.handle));
  }

  delete(id: string): Observable<void> {
    this.clearCache();
    return this.http.delete<void>(`${this.base}/${id}`).pipe(catchError(this.handle));
  }

  toggleActive(id: string, isActive: boolean): Observable<Accessory> {
    this.clearCache();
    return this.http.patch<Accessory>(`${this.base}/${id}/active`, { isActive })
      .pipe(catchError(this.handle));
  }

  private clearCache() {
    this.cache.clear();
  }

  private handle(err: any) {
    console.error('AccessoryService error', err);
    return throwError(() => err);
  }
}
