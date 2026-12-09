import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Đăng nhập · Quản lý hàn ray" };

export default function LoginPage(): never {
  redirect("/");
}
