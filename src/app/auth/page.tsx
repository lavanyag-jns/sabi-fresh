import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm/AuthForm";
import { authContent } from "@/content/auth";

export const metadata: Metadata = {
  title: authContent.signupMetaTitle,
};

export default function AuthPage() {
  return <AuthForm />;
}
