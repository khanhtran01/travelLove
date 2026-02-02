
import RegisterForm from "@/components/auth/RegisterForm"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Đăng Ký - Travel Memories",
  description: "Tạo tài khoản Travel Memories mới",
}

export default function RegisterPage() {
  return <RegisterForm />
}
