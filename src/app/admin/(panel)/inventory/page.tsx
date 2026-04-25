import {
  deleteInventoryItemAction,
  upsertInventoryItemAction,
} from "@/actions/admin";
import { SubmitButton } from "@/components/ui/submit-button";
import { getAdminInventoryData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { AlertTriangle, Package } from "lucide-react";

export const dynamic = "force-dynamic";

function StockPill({ inStock, reorderLevel }: { inStock: number; reorderLevel: number }) {
  if (inStock <= reorderLevel) {
    return <span className="admin-pill stock-critical">Low stock</span>;
  }
  if (inStock <= reorderLevel * 1.5) {
    return <span className="admin-pill stock-warning">Warning</span>;
  }
  return <span className="admin-pill stock-ok">In stock</span>;
}

export default async function AdminInventoryPage() {
  const session = await requireAdminSession();
  const data = await getAdminInventoryData(session.restaurantId);

  if (!data) return null;

  const lowStockCount = data.items.filter((i) => i.inStock <= i.reorderLevel).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Inventory</p>
          <h1 className="admin-page-title mt-1.5">Stock tracking</h1>
          <p className="admin-page-copy mt-1.5">
            Track par levels, reorder points, suppliers, and unit cost.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="admin-panel admin-metric-card px-4 py-3 flex items-center gap-3">
            <div className="admin-metric-icon" style={{ background: "#dbeafe" }}>
              <Package className="h-4 w-4" style={{ color: "#1e40af" }} />
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Total items</p>
              <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>{data.items.length}</p>
            </div>
          </div>
          {lowStockCount > 0 && (
            <div className="admin-panel admin-metric-card px-4 py-3 flex items-center gap-3">
              <div className="admin-metric-icon" style={{ background: "#fee2e2" }}>
                <AlertTriangle className="h-4 w-4" style={{ color: "#991b1b" }} />
              </div>
              <div>
                <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Low stock</p>
                <p className="text-xl font-bold" style={{ color: "#dc2626" }}>{lowStockCount}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.7fr_1.3fr]">
        <article className="admin-panel p-5 self-start">
          <p className="eyebrow">Add stock item</p>
          <form action={upsertInventoryItemAction} className="mt-4 space-y-3">
            <input className="field" name="name" placeholder="Item name" />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="unit" placeholder="kg, packs, bottles..." />
              <input className="field" name="supplier" placeholder="Supplier" />
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <input className="field" name="inStock" type="number" step="0.01" placeholder="In stock" />
              <input className="field" name="parLevel" type="number" step="0.01" placeholder="Par" />
              <input className="field" name="reorderLevel" type="number" step="0.01" placeholder="Reorder" />
              <input className="field" name="costPerUnit" type="number" step="0.01" placeholder="Cost/unit" />
            </div>
            <SubmitButton label="Save stock item" pendingLabel="Saving..." />
          </form>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow">Live inventory</p>
            <span className="admin-pill">{data.items.length} items</span>
          </div>
          <div className="mt-4 space-y-3">
            {data.items.map((item) => (
              <div key={item.id} className="admin-muted-panel p-3">
                <form action={upsertInventoryItemAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>
                        {item.name}
                      </span>
                      <StockPill inStock={item.inStock} reorderLevel={item.reorderLevel} />
                    </div>
                    <span className="text-xs" style={{ color: "var(--admin-subtle)" }}>
                      {item.supplier ?? "No supplier"}
                    </span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_80px_90px_90px_90px]">
                    <input className="field" name="name" defaultValue={item.name} />
                    <input className="field" name="supplier" defaultValue={item.supplier ?? ""} />
                    <input className="field" name="unit" defaultValue={item.unit} />
                    <input className="field" name="inStock" type="number" step="0.01" defaultValue={item.inStock} />
                    <input className="field" name="parLevel" type="number" step="0.01" defaultValue={item.parLevel} />
                    <input className="field" name="reorderLevel" type="number" step="0.01" defaultValue={item.reorderLevel} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <input className="field max-w-[160px]" name="costPerUnit" type="number" step="0.01" defaultValue={item.costPerUnit ?? ""} placeholder="Cost/unit" />
                    <button type="submit" className="admin-action">Save</button>
                  </div>
                </form>
                <form action={deleteInventoryItemAction} className="mt-2">
                  <input type="hidden" name="id" value={item.id} />
                  <button type="submit" className="admin-danger">Delete</button>
                </form>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
