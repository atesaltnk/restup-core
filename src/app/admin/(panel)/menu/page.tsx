import {
  deleteMenuCategoryAction,
  deleteMenuItemAction,
  upsertMenuCategoryAction,
  upsertMenuItemAction,
} from "@/actions/admin";
import { requireAdminSession } from "@/lib/auth";
import { getAdminMenuData } from "@/lib/data";
import { SubmitButton } from "@/components/ui/submit-button";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const session = await requireAdminSession();
  const data = await getAdminMenuData(session.restaurantId);

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Menu</p>
          <h1 className="admin-page-title mt-2">Categories and dishes</h1>
          <p className="admin-page-copy mt-2 max-w-2xl">
            Maintain the live menu that guests see on the public site and in
            ordering. Keep category order, availability, prices, and tags current.
          </p>
        </div>
        <span className="admin-pill">
          {data.categories.length} categories / {data.items.length} dishes
        </span>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.7fr_1.3fr]">
        <article className="admin-panel p-5">
          <p className="eyebrow">Add category</p>
          <form action={upsertMenuCategoryAction} className="mt-5 space-y-4">
            <input className="field" name="name" placeholder="Category name" required />
            <textarea
              className="textarea"
              name="description"
              placeholder="Short description"
            />
            <div className="grid gap-3 md:grid-cols-[1fr_auto]">
              <input
                className="field"
                name="sortOrder"
                type="number"
                placeholder="Sort order"
                defaultValue="0"
              />
              <label className="admin-check">
                <input type="checkbox" name="isFeatured" />
                Featured
              </label>
            </div>
            <SubmitButton label="Save category" pendingLabel="Saving..." />
          </form>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow">Existing categories</p>
            <span className="admin-pill">{data.categories.length}</span>
          </div>
          <div className="mt-5 space-y-3">
            {data.categories.length ? (
              data.categories.map((category) => (
                <div key={category.id} className="admin-muted-panel p-3">
                  <form action={upsertMenuCategoryAction} className="space-y-3">
                    <input type="hidden" name="id" value={category.id} />
                    <div className="grid gap-3 lg:grid-cols-[1fr_120px_auto]">
                      <input
                        className="field"
                        name="name"
                        defaultValue={category.name}
                        required
                      />
                      <input
                        className="field"
                        name="sortOrder"
                        type="number"
                        defaultValue={category.sortOrder}
                      />
                      <label className="admin-check">
                        <input
                          type="checkbox"
                          name="isFeatured"
                          defaultChecked={category.isFeatured}
                        />
                        Featured
                      </label>
                    </div>
                    <textarea
                      className="textarea"
                      name="description"
                      defaultValue={category.description}
                    />
                    <button type="submit" className="admin-action">
                      Save category
                    </button>
                  </form>
                  <form action={deleteMenuCategoryAction} className="mt-2">
                    <input type="hidden" name="id" value={category.id} />
                    <button type="submit" className="admin-danger">
                      Delete category
                    </button>
                  </form>
                </div>
              ))
            ) : (
              <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                Add the first category before creating dishes.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
        <article className="admin-panel p-5">
          <p className="eyebrow">Add dish</p>
          {data.categories.length ? (
            <form action={upsertMenuItemAction} className="mt-5 space-y-4">
              <select className="select" name="categoryId" required>
                {data.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <input className="field" name="name" placeholder="Dish name" required />
              <textarea
                className="textarea"
                name="description"
                placeholder="Ingredients and guest-facing description"
              />
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  className="field"
                  name="price"
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  required
                />
                <input className="field" name="image" placeholder="Image URL" />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <input className="field" name="tags" placeholder="Tags" />
                <input className="field" name="dietaryNotes" placeholder="Dietary notes" />
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  className="field"
                  name="prepMinutes"
                  type="number"
                  placeholder="Prep"
                  defaultValue="10"
                />
                <input
                  className="field"
                  name="spiceLevel"
                  type="number"
                  placeholder="Spice"
                  defaultValue="0"
                />
                <input
                  className="field"
                  name="sortOrder"
                  type="number"
                  placeholder="Sort"
                  defaultValue="0"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="admin-check">
                  <input type="checkbox" name="isAvailable" defaultChecked />
                  Available
                </label>
                <label className="admin-check">
                  <input type="checkbox" name="isFeatured" />
                  Featured
                </label>
              </div>
              <SubmitButton label="Save dish" pendingLabel="Saving..." />
            </form>
          ) : (
            <p className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
              Create a category first. Dishes need a category before they can go live.
            </p>
          )}
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow">Existing dishes</p>
            <span className="admin-pill">{data.items.length}</span>
          </div>
          <div className="mt-5 space-y-3">
            {data.items.length ? (
              data.items.map((item) => (
                <div key={item.id} className="admin-muted-panel p-3">
                  <form action={upsertMenuItemAction} className="space-y-3">
                    <input type="hidden" name="id" value={item.id} />
                    <div className="grid gap-3 xl:grid-cols-[180px_1fr_120px]">
                      <select
                        className="select"
                        name="categoryId"
                        defaultValue={item.categoryId}
                        required
                      >
                        {data.categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                      <input
                        className="field"
                        name="name"
                        defaultValue={item.name}
                        required
                      />
                      <input
                        className="field"
                        name="price"
                        type="number"
                        step="0.01"
                        defaultValue={item.price}
                        required
                      />
                    </div>
                    <textarea
                      className="textarea"
                      name="description"
                      defaultValue={item.description}
                    />
                    <div className="grid gap-3 md:grid-cols-2">
                      <input className="field" name="image" defaultValue={item.image} />
                      <input
                        className="field"
                        name="tags"
                        defaultValue={item.tags.join(", ")}
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-4">
                      <input
                        className="field"
                        name="dietaryNotes"
                        defaultValue={item.dietaryNotes.join(", ")}
                      />
                      <input
                        className="field"
                        name="prepMinutes"
                        type="number"
                        defaultValue={item.prepMinutes}
                      />
                      <input
                        className="field"
                        name="spiceLevel"
                        type="number"
                        defaultValue={item.spiceLevel}
                      />
                      <input
                        className="field"
                        name="sortOrder"
                        type="number"
                        defaultValue={item.sortOrder}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="admin-check">
                        <input
                          type="checkbox"
                          name="isAvailable"
                          defaultChecked={item.isAvailable}
                        />
                        Available
                      </label>
                      <label className="admin-check">
                        <input
                          type="checkbox"
                          name="isFeatured"
                          defaultChecked={item.isFeatured}
                        />
                        Featured
                      </label>
                      <button type="submit" className="admin-action">
                        Save dish
                      </button>
                    </div>
                  </form>
                  <form action={deleteMenuItemAction} className="mt-2">
                    <input type="hidden" name="id" value={item.id} />
                    <button type="submit" className="admin-danger">
                      Delete dish
                    </button>
                  </form>
                </div>
              ))
            ) : (
              <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                No dishes yet.
              </p>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
