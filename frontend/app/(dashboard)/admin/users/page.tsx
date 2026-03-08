import { UsersManagement } from "@/components/dashboard/users-management";

export default function AdminUsersPage() {
  return (
    <section className="container py-10">
      <h1 className="text-3xl font-black">Users Management</h1>
      <p className="mt-2 text-sm text-muted-foreground">Search users and assign roles from the live admin API.</p>
      <div className="mt-6">
        <UsersManagement />
      </div>
    </section>
  );
}
