"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  FolderTree,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

import type { Category } from "../../types/category.types";
import type { CategoryInput } from "../../services/category-api";

import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "../../hooks/useCategories";

interface CategoryFormState {
  id: number | null;
  name: string;
  slug: string;
  description: string;
  parentId: number | null;
  sortOrder: number;
  isActive: boolean;
}

const emptyForm: CategoryFormState = {
  id: null,
  name: "",
  slug: "",
  description: "",
  parentId: null,
  sortOrder: 0,
  isActive: true,
};

export function CategoryManager() {
  const { data, isPending, isError, refetch, isFetching } = useCategories(true);

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [form, setForm] = useState<CategoryFormState | null>(null);
  const [error, setError] = useState("");

  const categories = data?.data ?? [];
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const openCreate = (parentId: number | null = null) => {
    setError("");
    setForm({ ...emptyForm, parentId });
  };

  const openEdit = (category: Category) => {
    setError("");
    setForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      parentId: category.parentId,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    });
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;

    setError("");

    const payload: CategoryInput = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      parentId: form.parentId,
      sortOrder: Number(form.sortOrder),
      isActive: form.isActive,
    };

    try {
      if (form.id) {
        await updateMutation.mutateAsync({
          id: form.id,
          data: payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      setForm(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ذخیره دسته‌بندی انجام نشد.",
      );
    }
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(`دسته‌بندی «${category.name}» حذف شود؟`);

    if (!confirmed) return;

    setError("");

    try {
      await deleteMutation.mutateAsync(category.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حذف دسته‌بندی انجام نشد.");
    }
  };

  const renderCategories = (items: Category[], depth = 0): React.ReactNode =>
    items.map((category) => (
      <div key={category.id}>
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4"
          style={{ paddingRight: `${16 + depth * 28}px` }}
        >
          <div className="flex min-w-0 items-center gap-2">
            {depth > 0 ? (
              <ChevronLeft
                size={16}
                className="shrink-0 text-muted-foreground"
              />
            ) : (
              <FolderTree
                size={17}
                className="shrink-0 text-muted-foreground"
              />
            )}

            <div className="min-w-0">
              <p className="font-medium text-foreground">{category.name}</p>
              <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
                {category.slug}
              </p>
            </div>

            <span
              className={`rounded-md px-2 py-1 text-[11px] ${
                category.isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-surface text-muted-foreground"
              }`}
            >
              {category.isActive ? "فعال" : "غیرفعال"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openCreate(category.id)}
              className="rounded-lg border border-border p-2 text-muted-foreground transition hover:bg-surface hover:text-foreground"
              title="افزودن زیر‌دسته"
            >
              <Plus size={15} />
            </button>

            <button
              type="button"
              onClick={() => openEdit(category)}
              className="rounded-lg border border-border p-2 text-muted-foreground transition hover:bg-surface hover:text-foreground"
              title="ویرایش"
            >
              <Pencil size={15} />
            </button>

            <button
              type="button"
              onClick={() => handleDelete(category)}
              disabled={deleteMutation.isPending}
              className="rounded-lg border border-danger/30 p-2 text-danger transition hover:bg-danger/5 disabled:opacity-50"
              title="حذف"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {category.children?.length > 0 &&
          renderCategories(category.children, depth + 1)}
      </div>
    ));

  if (isPending) {
    return (
      <div className="rounded-2xl border border-border bg-background p-8 text-center text-sm text-muted-foreground">
        در حال دریافت دسته‌بندی‌ها...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-border bg-background p-8 text-center">
        <p className="text-sm text-danger">
          دریافت دسته‌بندی‌ها با خطا مواجه شد.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-4 rounded-xl border border-border px-4 py-2 text-sm"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            دسته‌ها و زیر‌دسته‌های فروشگاه را مدیریت کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreate()}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Plus size={17} />
          دسته اصلی جدید
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-danger/10 p-3 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-4">
          <h2 className="font-semibold">دسته‌بندی‌های فروشگاه</h2>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            title="به‌روزرسانی"
            className="rounded-lg p-2 text-muted-foreground hover:bg-background"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </button>
        </div>

        {categories.length ? (
          renderCategories(categories)
        ) : (
          <div className="px-5 py-14 text-center text-sm text-muted-foreground">
            هنوز دسته‌بندی‌ای ثبت نشده است.
          </div>
        )}
      </section>

      {form && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={handleSave}
            className="my-auto w-full max-w-lg space-y-4 rounded-2xl bg-background p-5 shadow-xl sm:p-6"
          >
            <h2 className="text-lg font-bold">
              {form.id
                ? "ویرایش دسته‌بندی"
                : form.parentId
                  ? "افزودن زیر‌دسته"
                  : "افزودن دسته اصلی"}
            </h2>

            {form.parentId && (
              <p className="text-xs text-muted-foreground">
                زیر‌دسته جدید به دسته والد انتخاب‌شده اضافه می‌شود.
              </p>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium">
                نام دسته‌بندی
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                شناسه متنی (Slug)
              </label>
              <input
                required
                dir="ltr"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-left text-sm outline-none focus:border-primary"
                placeholder="mobile-accessories"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">توضیحات</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  ترتیب نمایش
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) })
                  }
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <label className="flex items-center gap-2 self-end pb-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                دسته فعال باشد
              </label>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="rounded-xl border border-border px-4 py-2.5 text-sm"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {isSaving ? "در حال ذخیره..." : "ذخیره"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
