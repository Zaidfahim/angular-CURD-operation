import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SelectionModel } from '@angular/cdk/collections';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';

import { Accessory } from '../models/accessory.interface';

@Component({
  selector: 'app-accessory-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatCheckboxModule
  ],
  template: `
    <div class="toolbar">
      <mat-form-field appearance="outline" class="search">
        <mat-label>Search</mat-label>
        <input
          matInput
          [(ngModel)]="searchTerm"
          (ngModelChange)="searchChange.emit($event)"
          placeholder="Search by name or description"
        />
        <button *ngIf="searchTerm" matSuffix mat-icon-button aria-label="Clear" (click)="searchTerm=''; searchChange.emit('')">
          <mat-icon>close</mat-icon>
        </button>
      </mat-form-field>

      <button mat-raised-button color="primary" (click)="create.emit()">
        <mat-icon>add</mat-icon>
        New
      </button>

      <button mat-stroked-button (click)="refresh.emit()">
        <mat-icon>search</mat-icon>
        Search
      </button>

      <span class="spacer"></span>

      <!-- Bulk actions -->
      <button mat-stroked-button color="warn" [disabled]="!hasSelection" (click)="onBulkDelete()">
        <mat-icon>delete</mat-icon>
        Delete selected ({{ selection.selected.length }})
      </button>
      <button mat-stroked-button [disabled]="!hasSelection" (click)="onBulkToggle(true)">
        <mat-icon>toggle_on</mat-icon>
        Activate selected
      </button>
      <button mat-stroked-button [disabled]="!hasSelection" (click)="onBulkToggle(false)">
        <mat-icon>toggle_off</mat-icon>
        Deactivate selected
      </button>
    </div>

    <div *ngIf="loading" class="loading">
      <mat-progress-spinner mode="indeterminate" diameter="24"></mat-progress-spinner>
      <span>Loading…</span>
    </div>

    <div *ngIf="!loading && (!items || items.length === 0)" class="p-4 empty">
      <mat-icon>inventory_2</mat-icon>
      <h3>No accessories found</h3>
      <p>Try adjusting your search or create a new accessory.</p>
      <button mat-flat-button color="primary" (click)="create.emit()">
        <mat-icon>add</mat-icon>
        Create Accessory
      </button>
    </div>

    <div class="table-wrap" *ngIf="!loading && items?.length">
      <table
        mat-table
        [dataSource]="items"
        matSort
        (matSortChange)="onSort($event)"
        class="mat-elevation-z1 w-full"
      >
        <!-- Select (checkbox) -->
        <ng-container matColumnDef="select">
          <th mat-header-cell *matHeaderCellDef>
            <mat-checkbox
              [checked]="isAllSelected()"
              [indeterminate]="isIndeterminate()"
              (change)="masterToggle()"
              aria-label="Select all">
            </mat-checkbox>
          </th>
          <td mat-cell *matCellDef="let r">
            <mat-checkbox
              (click)="$event.stopPropagation()"
              (change)="$event ? selection.toggle(r) : null"
              [checked]="selection.isSelected(r)"
              aria-label="Select row">
            </mat-checkbox>
          </td>
        </ng-container>

        <!-- Name -->
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
          <td mat-cell *matCellDef="let r">
            <div class="name">
              <span class="title">{{ r.name }}</span>
              <span class="badge" [class.active]="r.isActive" [class.inactive]="!r.isActive">{{ r.isActive ? 'Active' : 'Inactive' }}</span>
            </div>
          </td>
        </ng-container>

        <!-- Description (hidden on mobile) -->
        <ng-container matColumnDef="description">
          <th mat-header-cell *matHeaderCellDef>Description</th>
          <td mat-cell *matCellDef="let r" class="muted">{{ r.description || '—' }}</td>
        </ng-container>

        <!-- Total (hidden on mobile) -->
        <ng-container matColumnDef="totalQuantity">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Total</th>
          <td mat-cell *matCellDef="let r">{{ r.totalQuantity }}</td>
        </ng-container>

        <!-- Available -->
        <ng-container matColumnDef="availableQuantity">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Available</th>
          <td mat-cell *matCellDef="let r">{{ r.availableQuantity }}</td>
        </ng-container>

        <!-- Cost (hidden on mobile) -->
        <ng-container matColumnDef="cost">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Cost</th>
          <td mat-cell *matCellDef="let r">
            {{ r.cost | currency:'LKR':'symbol-narrow':'1.2-2' }}
          </td>


        </ng-container>

        <!-- Status (tablet+desktop) -->
        <ng-container matColumnDef="isActive">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let r">
            <button mat-stroked-button color="primary" (click)="toggle.emit(r)">
              <mat-icon>{{ r.isActive ? 'toggle_on' : 'toggle_off' }}</mat-icon>
              {{ r.isActive ? 'Active' : 'Inactive' }}
            </button>
          </td>
        </ng-container>

        <!-- Actions -->
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef class="text-right">Actions</th>
          <td mat-cell *matCellDef="let r" class="text-right">
            <button mat-icon-button color="primary" (click)="edit.emit(r)" aria-label="Edit">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="remove.emit(r)" aria-label="Delete">
              <mat-icon>delete</mat-icon>
            </button>
            <button mat-icon-button (click)="toggle.emit(r)" aria-label="Toggle active">
              <mat-icon>{{ r.isActive ? 'toggle_off' : 'toggle_on' }}</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr
          mat-row
          *matRowDef="let row; columns: displayedColumns; trackBy: trackById">
        </tr>
      </table>
    </div>

    <mat-paginator
      [length]="total"
      [pageIndex]="page"
      [pageSize]="pageSize"
      [pageSizeOptions]="[5,10,25,50]"
      (page)="onPage($event)">
    </mat-paginator>
  `,
  styles: [`
    :host { display: block; }
    .w-full { width: 100%; }

    .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .spacer { flex: 1; }
    .search { width: 320px; max-width: 100%; }

    .loading {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
    }

    .table-wrap { overflow: auto; border: 1px solid rgba(0,0,0,0.06); border-radius: 12px; }
    .p-4 { padding: 16px; }

    .empty { text-align: center; border: 1px dashed rgba(0,0,0,0.2); border-radius: 12px; padding: 24px; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: rgba(0,0,0,0.4); }

    .text-right { text-align: right; }
    .muted { color: rgba(0,0,0,0.6); }

    .name { display: inline-flex; align-items: center; gap: 8px; }
    .name .title { font-weight: 600; }
    .badge {
      font-size: 11px; padding: 2px 6px; border-radius: 999px; border: 1px solid transparent;
    }
    .badge.active { color: #0f5132; background: #d1e7dd; border-color: #badbcc; }
    .badge.inactive { color: #664d03; background: #fff3cd; border-color: #ffecb5; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccessoryListComponent implements OnInit {
  @Input() items: Accessory[] = [];
  @Input() total = 0;
  @Input() page = 0;
  @Input() pageSize = 10;
  @Input() loading = false;

  @Output() searchChange = new EventEmitter<string>();
  @Output() create = new EventEmitter<void>();
  @Output() edit = new EventEmitter<Accessory>();
  @Output() remove = new EventEmitter<Accessory>();
  @Output() toggle = new EventEmitter<Accessory>();
  @Output() pageChange = new EventEmitter<{
    page: number;
    pageSize: number;
    sortBy: string;
    sortDir: 'asc' | 'desc';
  }>();
  @Output() refresh = new EventEmitter<void>();

  // bulk
  @Output() bulkDelete = new EventEmitter<Accessory[]>();
  @Output() bulkToggle = new EventEmitter<{ rows: Accessory[]; isActive: boolean }>();

  // current sort state
  searchTerm = '';
  sortBy = '';
  sortDir: 'asc' | 'desc' = 'asc';

  // selection
  selection = new SelectionModel<Accessory>(true, []);
  get hasSelection() { return this.selection.selected.length > 0; }

  // responsive columns
  displayedColumns: string[] = [];
  private readonly desktopCols = ['select','name','description','totalQuantity','availableQuantity','cost','isActive','actions'];
  private readonly tabletCols  = ['select','name','availableQuantity','cost','isActive','actions'];
  private readonly mobileCols  = ['select','name','availableQuantity','actions'];

  private bp = inject(BreakpointObserver);

  ngOnInit(): void {
    // set initial / responsive columns
    this.bp.observe([Breakpoints.Handset, Breakpoints.Tablet]).subscribe(state => {
      if (state.breakpoints[Breakpoints.Handset]) {
        this.displayedColumns = [...this.mobileCols];
      } else if (state.breakpoints[Breakpoints.Tablet]) {
        this.displayedColumns = [...this.tabletCols];
      } else {
        this.displayedColumns = [...this.desktopCols];
      }
    });
  }

  trackById(_: number, r: Accessory) { return r.id; }

  onPage(ev: PageEvent) {
    this.pageChange.emit({
      page: ev.pageIndex,
      pageSize: ev.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir
    });
  }

  onSort(ev: Sort) {
    this.sortBy = ev.active;
    this.sortDir = (ev.direction || 'asc') as 'asc' | 'desc';
    this.pageChange.emit({
      page: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir
    });
  }

  // selection helpers
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.items?.length ?? 0;
    return numRows > 0 && numSelected === numRows;
  }

  isIndeterminate(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.items?.length ?? 0;
    return numSelected > 0 && numSelected < numRows;
  }

  masterToggle(): void {
    this.isAllSelected()
      ? this.selection.clear()
      : this.items.forEach(row => this.selection.select(row));
  }

  // bulk actions
  onBulkDelete(): void {
    if (!this.hasSelection) return;
    this.bulkDelete.emit([...this.selection.selected]);
    this.selection.clear();
  }

  onBulkToggle(isActive: boolean): void {
    if (!this.hasSelection) return;
    this.bulkToggle.emit({ rows: [...this.selection.selected], isActive });
    this.selection.clear();
  }
}
