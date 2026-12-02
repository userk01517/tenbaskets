"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { adminService } from "@/services/adminService";
import { User, UserRole } from "@/types/auth";
import toast from "react-hot-toast";

const ROLE_BADGE: Record<UserRole, "amber" | "green" | "blue"> = {
  CUSTOMER: "amber",
  INSTRUCTOR: "green",
  ADMIN: "blue",
};

export default function AdminUsersPage() {
  const { isLoading: authLoading } = useRequireAuth("ADMIN");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (authLoading) return;
    adminService.getUsers()
      .then((data) => setUsers(data.results))
      .catch(() => toast.error("Failed to load users."))
      .finally(() => setLoading(false));
  }, [authLoading]);

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.first_name.toLowerCase().includes(q) ||
      u.last_name.toLowerCase().includes(q)
    );
  });

  if (authLoading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  return (
    <>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#8B6F5E] mb-4 flex items-center gap-1.5">
          <Link href="/admin" className="hover:text-[#1A0F08]">Admin</Link>
          <span>/</span>
          <span className="text-[#1A0F08] font-medium">Users</span>
        </nav>

        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#2C1810]">Users</h1>
            {!loading && (
              <p className="text-sm text-[#8B6F5E] mt-0.5">{users.length} total</p>
            )}
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="px-4 py-2 text-sm rounded-xl border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574] w-64"
          />
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64"><Spinner /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA]">
            <div className="text-5xl mb-4">👥</div>
            <p className="text-[#8B6F5E]">{search ? "No users match your search." : "No users found."}</p>
          </div>
        ) : (
          <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EDD9BA] bg-[#FDF6EC]">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">User</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Username</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Role</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Phone</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => (
                    <tr key={user.id} className="border-b border-[#EDD9BA] hover:bg-[#F5ECD7] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#2C1810] text-[#FDF6EC] flex items-center justify-center text-xs font-bold uppercase shrink-0">
                            {user.first_name?.[0] ?? user.email[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-[#2C1810]">
                              {user.first_name} {user.last_name}
                            </p>
                            <p className="text-xs text-[#8B6F5E]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[#8B6F5E]">@{user.username}</td>
                      <td className="px-5 py-3.5">
                        <Badge label={user.role} variant={ROLE_BADGE[user.role]} />
                      </td>
                      <td className="px-5 py-3.5 text-[#8B6F5E]">{user.phone || "—"}</td>
                      <td className="px-5 py-3.5 text-[#8B6F5E]">
                        {new Date(user.date_joined).toLocaleDateString("en-NP", { year: "numeric", month: "short", day: "numeric" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
