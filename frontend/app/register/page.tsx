"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to login page (which now handles both login and signup)
    router.replace("/login");
  }, [router]);

  return null;
}
