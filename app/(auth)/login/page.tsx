
import LoginForm from "@/components/auth/LoginForm"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Đăng Nhập - Travel Memories",
  description: "Đăng nhập vào tài khoản Travel Memories",
}

export default function LoginPage() {
  return <LoginForm />
}
