import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { AddUserDialog, CreateAccountDialog, OrgToggle, ResetPasswordDialog, UserToggle } from "./account-forms";

export const metadata: Metadata = { title: "Accounts" };

export default async function AccountsPage() {
  await requireUser("admin");
  const [orgs, users] = await Promise.all([
    db.select().from(schema.organizations).orderBy(asc(schema.organizations.name)),
    db
      .select({
        id: schema.users.id,
        name: schema.users.name,
        email: schema.users.email,
        active: schema.users.active,
        lastLoginAt: schema.users.lastLoginAt,
        organizationId: schema.users.organizationId,
      })
      .from(schema.users)
      .orderBy(asc(schema.users.createdAt)),
  ]);

  const groups = [
    { type: "company" as const, title: "Product companies", orgs: orgs.filter((o) => o.type === "company") },
    { type: "theatre" as const, title: "Theatres", orgs: orgs.filter((o) => o.type === "theatre") },
  ];

  return (
    <>
      <PageHeader
        title="Accounts"
        description="Create logins for product companies and theatres, and hand them over yourself."
        actions={<CreateAccountDialog />}
      />
      <div className="grid gap-8">
        {groups.map((g) => (
          <section key={g.type}>
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">
              {g.title} ({g.orgs.length})
            </h2>
            {g.orgs.length === 0 && (
              <p className="rounded-xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">None yet.</p>
            )}
            <div className="grid gap-3 lg:grid-cols-2">
              {g.orgs.map((org) => {
                const members = users.filter((u) => u.organizationId === org.id);
                return (
                  <Card key={org.id} size="sm" className={org.active ? undefined : "opacity-60"}>
                    <CardHeader>
                      <CardTitle className="flex flex-wrap items-center gap-2">
                        {org.name}
                        {!org.active && <Badge variant="outline">Turned off</Badge>}
                      </CardTitle>
                      <CardDescription>{[org.city, org.phone].filter(Boolean).join(" · ") || "No contact details"}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <ul className="divide-y rounded-lg border">
                        {members.map((u) => (
                          <li key={u.id} className="flex flex-wrap items-center gap-2 p-2.5 text-sm">
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-medium">
                                {u.name} {!u.active && <span className="text-xs font-normal text-muted-foreground">(off)</span>}
                              </div>
                              <div className="truncate text-xs text-muted-foreground">
                                {u.email} · {u.lastLoginAt ? `last in ${formatDateTime(u.lastLoginAt)}` : "never signed in"}
                              </div>
                            </div>
                            <ResetPasswordDialog userId={u.id} email={u.email} />
                            <UserToggle userId={u.id} active={u.active} />
                          </li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap justify-between gap-2">
                        <AddUserDialog organizationId={org.id} orgName={org.name} />
                        <OrgToggle organizationId={org.id} active={org.active} name={org.name} />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
