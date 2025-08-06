"use client";

import { useAuth } from "../../hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import Loading from "@/components/common/Loading/Loading";
import { useLanguage } from "@/contexts/useLanguage";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    // Only redirect if not loading and not authenticated
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <Loading message={t('common.loading')} />
    );
  }

  // Show loading state while redirecting if not authenticated
  if (!isAuthenticated) {
    return (
      <Loading message={t('common.redirectingToLogin')} />
    );
  }

  return <Layout>{children}</Layout>;
} 