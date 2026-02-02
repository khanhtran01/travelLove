
import FadeIn from "@/components/animations/FadeIn"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-100 via-white to-blue-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 p-4">
      <FadeIn className="w-full max-w-md">
        {children}
      </FadeIn>
    </div>
  )
}
