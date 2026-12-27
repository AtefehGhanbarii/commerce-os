"use client";

import { useState } from "react";

import {
  flexRender,
  tableFeatures,
  useTable,
  columnFilteringFeature,
  globalFilteringFeature,
  createFilteredRowModel,
  filterFn_includesString,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  columnVisibilityFeature,
  sortFn_alphanumeric,
  sortFn_text,
  sortFn_datetime,
} from "@tanstack/react-table";

import type { ColumnDef, RowData } from "@tanstack/react-table";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  X,
} from "lucide-react";

export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  columnVisibilityFeature,

  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),

  filterFns: {
    includesString: filterFn_includesString,
  },

  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
  },
});

type DataTableProps<TData extends RowData> = {
  columns: ColumnDef<typeof dataTableFeatures, TData>[];
  data: TData[];
  minWidth?: string;
  pageSize?: number;
  pageSizeOptions?: number[];
  showColumnVisibility?: boolean;
  showPagination?: boolean;
  showGlobalFilter?: boolean;
  globalFilterPlaceholder?: string;
  emptyMessage?: string;
};

export function DataTable<TData extends RowData>({
  columns,
  data,
  minWidth = "800px",
  pageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  showColumnVisibility = true,
  showPagination = true,
  showGlobalFilter = true,
  globalFilterPlaceholder = "جست‌وجو در اطلاعات جدول...",
  emptyMessage = "اطلاعاتی برای نمایش وجود ندارد.",
}: DataTableProps<TData>) {
  const [visibilityMenuOpen, setVisibilityMenuOpen] = useState(false);

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    globalFilterFn: "includesString",
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize,
      },
    },
  });

  const rows = table.getRowModel().rows;
  const globalFilter = table.state.globalFilter ?? "";

  const handleGlobalFilterChange = (value: string) => {
    table.setGlobalFilter(value);
    table.setPageIndex(0);
  };

  return (
    <div className="w-full space-y-4">
      {(showGlobalFilter || showColumnVisibility) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {showGlobalFilter && (
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <input
                type="text"
                value={globalFilter}
                onChange={(event) =>
                  handleGlobalFilterChange(event.target.value)
                }
                placeholder={globalFilterPlaceholder}
                className="h-11 w-full rounded-lg border border-border bg-background py-2 pr-10 pl-10 text-sm outline-none transition focus:border-foreground"
              />

              {globalFilter && (
                <button
                  type="button"
                  onClick={() => handleGlobalFilterChange("")}
                  aria-label="پاک کردن جست‌وجو"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}

          {showColumnVisibility && (
            <div className="relative self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setVisibilityMenuOpen((open) => !open)}
                className="flex h-11 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm transition hover:bg-surface"
              >
                <Eye size={16} />
                نمایش ستون‌ها
                <ChevronDown size={15} />
              </button>

              {visibilityMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="بستن منوی ستون‌ها"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setVisibilityMenuOpen(false)}
                  />

                  <div className="absolute left-0 top-full z-20 mt-2 min-w-48 rounded-xl border border-border bg-background p-3 shadow-lg">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">
                      ستون‌های قابل نمایش
                    </p>

                    <div className="max-h-64 space-y-2 overflow-y-auto">
                      {table.getAllLeafColumns().map((column) => (
                        <label
                          key={column.id}
                          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-surface"
                        >
                          <input
                            type="checkbox"
                            checked={column.getIsVisible()}
                            onChange={column.getToggleVisibilityHandler()}
                            className="accent-current"
                          />
                          <span>
                            {typeof column.columnDef.header === "string"
                              ? column.columnDef.header
                              : column.id}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="w-full overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-right text-sm" style={{ minWidth }}>
          <thead className="bg-surface text-muted-foreground">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sorted = header.column.getIsSorted();

                  return (
                    <th
                      key={header.id}
                      className="whitespace-nowrap px-5 py-4 font-medium"
                    >
                      {header.isPlaceholder ? null : (
                        <button
                          type="button"
                          disabled={!header.column.getCanSort()}
                          onClick={header.column.getToggleSortingHandler()}
                          className={`inline-flex items-center gap-2 ${
                            header.column.getCanSort()
                              ? "cursor-pointer transition hover:text-foreground"
                              : "cursor-default"
                          }`}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}

                          {header.column.getCanSort() && (
                            <span className="text-muted-foreground">
                              {sorted === "asc" ? (
                                <ArrowUp size={14} />
                              ) : sorted === "desc" ? (
                                <ArrowDown size={14} />
                              ) : (
                                <ArrowUpDown size={14} />
                              )}
                            </span>
                          )}
                        </button>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-border transition hover:bg-surface"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-5 py-4">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={table.getVisibleLeafColumns().length || 1}
                  className="px-5 py-12 text-center text-muted-foreground"
                >
                  {globalFilter
                    ? "نتیجه‌ای برای جست‌وجوی شما پیدا نشد."
                    : emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showPagination && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>تعداد نمایش:</span>

            <select
              value={table.state.pagination.pageSize}
              onChange={(event) => {
                table.setPageSize(Number(event.target.value));
                table.setPageIndex(0);
              }}
              className="h-9 rounded-lg border border-border bg-background px-2 text-foreground outline-none"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-sm text-muted-foreground">
              صفحه {table.state.pagination.pageIndex + 1} از{" "}
              {Math.max(table.getPageCount(), 1)}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                aria-label="صفحه قبل"
                className="flex size-9 items-center justify-center rounded-lg border border-border transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>

              <button
                type="button"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                aria-label="صفحه بعد"
                className="flex size-9 items-center justify-center rounded-lg border border-border transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
