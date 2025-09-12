/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { AccessoryService } from './accessory.service';
import { environment } from '../../../../environments/environment';  // ← 3 levels up
import {
  Accessory,
  AccessoryQueryParams,
  PaginatedResponse
} from '../models/accessory.interface';

const ex = (v: any) => (expect(v) as any);

describe('AccessoryService', () => {
  let svc: AccessoryService;
  let httpMock: HttpTestingController;

  const base = `${environment.apiBase}/accessories`;

  const sampleList: PaginatedResponse<Accessory> = {
    items: [
      {
        id: 'a1',
        name: 'Mouse',
        description: 'Wireless',
        totalQuantity: 10,
        availableQuantity: 8,
        cost: 2000,
        isActive: true,
        createdAt: '',
        updatedAt: ''
      }
    ],
    total: 1,
    page: 0,
    pageSize: 0
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AccessoryService],
    });
    svc = TestBed.inject(AccessoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getAll should GET list with query params', () => {
    const params: AccessoryQueryParams = {
      page: 0, pageSize: 10, search: 'm', sortBy: 'name', sortDir: 'asc'
    };

    let result!: PaginatedResponse<Accessory>;
    svc.getAll(params).subscribe(res => (result = res));

    const req = httpMock.expectOne(r =>
      r.url === base &&
      r.params.get('page') === '0' &&
      r.params.get('pageSize') === '10' &&
      r.params.get('search') === 'm' &&
      r.params.get('sortBy') === 'name' &&
      r.params.get('sortDir') === 'asc'
    );
    ex(req.request.method).toBe('GET');

    req.flush(sampleList);

    ex(result.items.length).toBe(1);
    ex(result.total).toBe(1);
    ex(result.items[0].name).toBe('Mouse');
  });

  it('getAll should coalesce duplicate in-flight requests (shareReplay)', () => {
    const params: AccessoryQueryParams = { page: 0, pageSize: 10 };

    let v1!: PaginatedResponse<Accessory>;
    let v2!: PaginatedResponse<Accessory>;

    svc.getAll(params).subscribe(res => (v1 = res));
    svc.getAll(params).subscribe(res => (v2 = res));

    const req = httpMock.expectOne(r =>
      r.url === base &&
      r.params.get('page') === '0' &&
      r.params.get('pageSize') === '10'
    );
    ex(req.request.method).toBe('GET');

    req.flush(sampleList);

    ex(v1.items.length).toBe(1);
    ex(v2.items.length).toBe(1);
  });

  it('getById should GET /:id', () => {
    let result!: Accessory;
    svc.getById('a1').subscribe(res => (result = res));

    const req = httpMock.expectOne(`${base}/a1`);
    ex(req.request.method).toBe('GET');
    req.flush(sampleList.items[0]);

    ex(result.id).toBe('a1');
    ex(result.name).toBe('Mouse');
  });

  it('create should POST body', () => {
    const payload = {
      name: 'Mouse 2', description: 'Wireless',
      totalQuantity: 5, availableQuantity: 5, cost: 10, isActive: true
    };

    let result!: Accessory;
    svc.create(payload).subscribe(res => (result = res));

    const req = httpMock.expectOne(base);
    ex(req.request.method).toBe('POST');
    ex(req.request.body).toEqual(payload);

    req.flush({ id: 'a2', ...payload });

    ex(result.id).toBe('a2');
    ex(result.name).toBe('Mouse 2');
  });

  it('update should PUT /:id', () => {
    const payload = {
      name: 'Mouse 2', description: 'Wireless',
      totalQuantity: 5, availableQuantity: 5, cost: 10, isActive: true
    };

    let result!: Accessory;
    svc.update('a1', payload).subscribe(res => (result = res));

    const req = httpMock.expectOne(`${base}/a1`);
    ex(req.request.method).toBe('PUT');
    ex(req.request.body).toEqual(payload);

    req.flush({ id: 'a1', ...payload });

    ex(result.name).toBe('Mouse 2');
  });

  it('delete should DELETE /:id', () => {
    let called = false;
    svc.delete('a1').subscribe(() => (called = true));

    const req = httpMock.expectOne(`${base}/a1`);
    ex(req.request.method).toBe('DELETE');
    req.flush(null);

    ex(called).toBe(true);
  });

  it('toggleActive should PATCH /:id/active', () => {
    let result!: Accessory;
    svc.toggleActive('a1', false).subscribe(res => (result = res));

    const req = httpMock.expectOne(`${base}/a1/active`);
    ex(req.request.method).toBe('PATCH');
    ex(req.request.body).toEqual({ isActive: false });

    req.flush({ ...sampleList.items[0], isActive: false });

    ex(result.isActive).toBe(false);
  });
});
