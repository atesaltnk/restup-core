import Link from "next/link";
import { loginAdminAction, logoutAdminAction } from "@/actions/admin";
import { SubmitButton } from "@/components/ui/submit-button";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const error = typeof query.error === "string" ? query.error : null;
  const session = await getSession();
  const errorCopy: Record<string, string> = {
    "admin-not-found":
      "Admin user was not found. After adding DATABASE_URL, run the database seed or create an admin user.",
    "database-unavailable":
      "Database connection failed. Check DATABASE_URL, run migrations, and try again.",
    "restaurant-not-found":
      "Admin user exists, but its restaurant was not found. Re-run the seed or check tenant data.",
    "invalid-credentials":
      "Invalid credentials. Use the seeded admin account or your Neon-backed user.",
  };

  return (
    <main className="admin-shell min-h-screen px-5 py-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <section className="admin-panel p-6 lg:p-8">
          <p className="eyebrow">Rest-Up Admin</p>
          <h1 className="admin-page-title mt-3">Restaurant operations</h1>
          <p className="admin-page-copy mt-3 max-w-xl">
            Use this panel to manage orders, reservations, menu items,
            inventory, staff, reports, and publishing for one restaurant.
          </p>

          <div className="admin-muted-panel mt-6 p-4">
            <p className="text-xs font-semibold text-slate-500">
              Preview credentials
            </p>
            <p className="mt-3 text-sm font-medium text-slate-950">
              owner@restupclient.com
            </p>
            <p className="mt-1 text-sm text-slate-600">restup-admin</p>
          </div>
        </section>

        <section className="admin-panel p-6 lg:p-8">
          <p className="eyebrow">Secure login</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-950">
            Sign in to admin
          </h2>
          <p className="admin-page-copy mt-2">
            Sessions are restaurant-scoped. Changes write to the connected
            database when `DATABASE_URL` is configured.
          </p>

          {session ? (
            <div className="mt-5 rounded-md border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              <p className="font-semibold">An admin session is already active.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/admin" className="admin-action text-xs">
                  Open dashboard
                </Link>
                <form action={logoutAdminAction}>
                  <button className="admin-action admin-action-secondary text-xs">
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="mt-5 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errorCopy[error] ?? errorCopy["invalid-credentials"]}
            </div>
          ) : null}

          <form action={loginAdminAction} className="mt-6 space-y-4">
            <input
              className="field"
              name="email"
              placeholder="owner@restupclient.com"
              required
              type="email"
            />
            <input
              className="field"
              name="password"
              placeholder="Password"
              required
              type="password"
            />
            <SubmitButton
              className="w-full"
              label="Enter dashboard"
              pendingLabel="Signing in..."
            />
          </form>
        </section>
      </div>
    </main>
  );
}
