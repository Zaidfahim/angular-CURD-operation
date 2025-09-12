// accessory-list.container.ts (simplified)
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';

import { Accessory, AccessoryQueryParams, CreateAccessoryRequest } from '../models/accessory.interface';
import { AccessoryService } from '../services/accessory.service';
import { AccessoryListComponent } from '../components/accessory-list.component';
import { AccessoryFormComponent } from '../components/accessory-form.component';
import { ConfirmDialogComponent, ConfirmDialogData } from 'src/app/shared';


@Component({
  selector: 'app-accessory-list-container',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatSnackBarModule, AccessoryListComponent, ],
  template: `
    <app-accessory-list
      [items]="items"
      [total]="total"
      [page]="page"
      [pageSize]="pageSize"
      [loading]="loading"

      (searchChange)="onSearch($event)"
      (create)="onCreate()"
      (edit)="onEdit($event)"
      (remove)="onDelete($event)"
      (toggle)="onToggle($event)"
      (pageChange)="onPage($event)"
      (refresh)="load(true)"

      (bulkDelete)="onBulkDelete($event)"
      (bulkToggle)="onBulkToggle($event)"
    />
  `
})
export class AccessoryListContainer {
  // table/query state
  page = 0;
  pageSize = 10;
  search = '';
  sortBy: keyof Accessory | '' = '';
  sortDir: 'asc' | 'desc' = 'asc';

  // view state
  items: Accessory[] = [];
  total = 0;
  loading = false;

  constructor(
    private svc: AccessoryService,
    private dialog: MatDialog,
    private snack: MatSnackBar
  ) {
    this.load();
  }

  // build query from current state 
  private query(): AccessoryQueryParams {
    return {
      page: this.page,
      pageSize: this.pageSize,
      search: this.search,
      sortBy: this.sortBy || undefined,
      sortDir: this.sortDir || undefined
    };
  }

 //Load data; pass force=true to bypass cache (refresh/after mutations)
  load(force = false) {
    this.loading = true;
    this.svc.getAll(this.query(), force).subscribe({
      next: (resp) => {
        this.items = resp.items;
        this.total = resp.total;
      },
      error: () => this.snack.open('Failed to load accessories', 'Dismiss', { duration: 3000 }),
      complete: () => (this.loading = false)
    });
  }

  //List events
  onSearch(term: string) {
    this.search = (term ?? '').trim();
    this.page = 0;      // reset to first page when searching
    this.load();        // cached load is fine
  }

  onPage(e: { page: number; pageSize: number; sortBy: string; sortDir: 'asc' | 'desc' }) {
    const sizeChanged = e.pageSize !== this.pageSize;
    this.page = sizeChanged ? 0 : e.page;
    this.pageSize = e.pageSize;
    this.sortBy = (e.sortBy as keyof Accessory) || '';
    this.sortDir = e.sortDir || 'asc';
    this.load(); // cached load
  }

  // ===== CRUD (with dialogs) =====
  onCreate() {
    const ref = this.dialog.open(AccessoryFormComponent, { width: '520px', data: null });
    ref.afterClosed().subscribe((payload: CreateAccessoryRequest | undefined) => {
      if (!payload) return;
      this.svc.create(payload).subscribe({
        next: () => { this.snack.open('Accessory created', 'OK', { duration: 2000 }); this.load(true); },
        error: () => { this.snack.open('Create failed', 'Dismiss', { duration: 3000 }); }
      });
    });
  }

  onEdit(row: Accessory) {
    const ref = this.dialog.open(AccessoryFormComponent, { width: '520px', data: row });
    ref.afterClosed().subscribe((payload: CreateAccessoryRequest | undefined) => {
      if (!payload) return;
      this.svc.update(row.id, payload).subscribe({
        next: () => { this.snack.open('Accessory updated', 'OK', { duration: 2000 }); this.load(true); },
        error: () => { this.snack.open('Update failed', 'Dismiss', { duration: 3000 }); }
      });
    });
  }

  onDelete(row: Accessory) {
    this.ask(
      { title: 'Delete Accessory', message: `Delete "${row.name}"? This cannot be undone.`, confirmText: 'Delete' },
      () => this.svc.delete(row.id),
      'Accessory deleted'
    );
  }

  onToggle(row: Accessory) {
    const makeActive = !row.isActive;
    this.ask(
      {
        title: makeActive ? 'Activate' : 'Deactivate',
        message: `${makeActive ? 'Activate' : 'Deactivate'} "${row.name}"?`,
        confirmText: makeActive ? 'Activate' : 'Deactivate'
      },
      () => this.svc.toggleActive(row.id, makeActive),
      `Accessory ${makeActive ? 'activated' : 'deactivated'}`
    );
  }

  // ===== Bulk actions (simple with forkJoin) =====
  onBulkDelete(rows: Accessory[]) {
    if (!rows?.length) return;
    this.ask(
      { title: 'Delete Selected', message: `Delete ${rows.length} item(s)? This cannot be undone.`, confirmText: 'Delete All' },
      () => forkJoin(rows.map(r => this.svc.delete(r.id))),
      `Deleted ${rows.length} item(s)`
    );
  }

  onBulkToggle(e: { rows: Accessory[]; isActive: boolean }) {
    const { rows, isActive } = e;
    if (!rows?.length) return;
    this.ask(
      { title: isActive ? 'Mark Active' : 'Mark Inactive', message: `Update ${rows.length} item(s)?`, confirmText: 'Apply' },
      () => forkJoin(rows.map(r => this.svc.toggleActive(r.id, isActive))),
      `Updated ${rows.length} item(s)`
    );
  }

  // ===== Helper: confirm + run op + toast + reload =====
  private ask(data: ConfirmDialogData, op$: () => any, successMsg: string) {
    const ref = this.dialog.open(ConfirmDialogComponent, { data });
    ref.afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;
      this.loading = true;
      op$().subscribe({
        next: () => { this.snack.open(successMsg, 'OK', { duration: 2500 }); this.load(true); },
        error: () => { this.loading = false; this.snack.open('Operation failed', 'Dismiss', { duration: 3500 }); }
      });
    });
  }
}
