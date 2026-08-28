"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  Map, 
  Calendar, 
  ImageIcon, 
  DollarSign, 
  Users, 
  Heart,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Globe,
  Camera,
  Plane
} from "lucide-react"
import { motion } from "framer-motion"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"


const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100
    }
  }
}

export default function LandingPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me")
        if (res.ok) {
          const data = await res.json()
          setUser(data.user)
        }
      } catch (e) {
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }
    
    checkAuth()
  }, [])

  const features = [
    {
      icon: Map,
      title: "Lập kế hoạch chi tiết",
      description: "Tạo lịch trình từng ngày với địa điểm, thời gian và hoạt động cụ thể. Quản lý mọi chi tiết chuyến đi một cách dễ dàng.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: ImageIcon,
      title: "Lưu trữ kỷ niệm",
      description: "Upload và quản lý hình ảnh, video từ chuyến đi. Tạo album kỷ niệm đẹp mắt để chia sẻ với người thân.",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: DollarSign,
      title: "Quản lý chi tiêu",
      description: "Theo dõi ngân sách và chi phí theo từng danh mục. Biểu đồ trực quan giúp bạn kiểm soát tài chính tốt hơn.",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: Users,
      title: "Chia sẻ với đối tác",
      description: "Mời người yêu cùng tham gia lập kế hoạch. Cùng nhau tạo nên những chuyến đi đáng nhớ.",
      color: "from-orange-500 to-red-500"
    }
  ]

  const benefits = [
    "Giao diện thân thiện, dễ sử dụng",
    "Đồng bộ dữ liệu trên mọi thiết bị",
    "Bảo mật thông tin tuyệt đối",
    "Miễn phí 100% mọi tính năng",
    "Hỗ trợ tiếng Việt hoàn toàn",
    "Cập nhật tính năng liên tục"
  ]

  const stats = [
    { number: "1000+", label: "Chuyến đi" },
    { number: "500+", label: "Người dùng" },
    { number: "10,000+", label: "Kỷ niệm" },
    { number: "99%", label: "Hài lòng" }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50/30 to-white">
      {/* Header */}
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-lg"
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plane className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl text-primary">TravelMemories</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
              Tính năng
            </a>
            <a href="#benefits" className="text-sm font-medium hover:text-primary transition-colors">
              Ưu điểm
            </a>
            <a href="#cta" className="text-sm font-medium hover:text-primary transition-colors">
              Bắt đầu
            </a>
          </nav>
          {!isLoading && (
            <Button asChild>
              <Link href={user ? "/dashboard" : "/login"}>
                {user ? "Vào Dashboard" : "Đăng nhập"}
              </Link>
            </Button>
          )}
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 opacity-50" />
        <div className="container mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="space-y-6"
            >
              <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Ứng dụng quản lý du lịch #1 cho cặp đôi</span>
              </motion.div>
              
              <motion.h1 
                variants={fadeInUp}
                className="text-4xl md:text-6xl font-bold leading-tight"
              >
                Lưu Giữ Mọi Khoảnh Khắc{" "}
                <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                  Chuyến Đi Của Bạn
                </span>
              </motion.h1>
              
              <motion.p 
                variants={fadeInUp}
                className="text-lg text-muted-foreground"
              >
                Lên kế hoạch, theo dõi chi phí và lưu giữ hình ảnh cho những chuyến đi 
                cùng nhau. Tất cả trong ứng dụng duy nhất.
              </motion.p>

              <motion.div 
                variants={fadeInUp}
                className="flex flex-wrap gap-4"
              >
                <Button size="lg" className="text-base" asChild>
                  <Link href="/register">
                    Bắt đầu ngay
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="text-base" asChild>
                  <Link href="#features">
                    Tìm hiểu thêm
                  </Link>
                </Button>
              </motion.div>

              <motion.div 
                variants={fadeInUp}
                className="flex items-center gap-8 pt-4"
              >
                {stats.map((stat, index) => (
                  <div key={index}>
                    <div className="text-2xl font-bold text-primary">{stat.number}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="relative aspect-square rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/hero-couple.png"
                  alt="Couple traveling together"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <motion.div
                animate={{ 
                  y: [0, -20, 0],
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                    <Heart className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold">Đà Lạt 3N2Đ</div>
                    <div className="text-sm text-muted-foreground">Hoàn thành</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-4">
              <Globe className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Tính năng nổi bật</span>
            </motion.div>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold mb-4">
              Mọi thứ bạn cần cho chuyến đi hoàn hảo
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Công cụ toàn diện giúp bạn lập kế hoạch, quản lý và lưu giữ kỷ niệm
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div key={index} variants={scaleIn}>
                <Card className="h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-primary/20">
                  <CardContent className="p-6 space-y-4">
                    <div className={`h-14 w-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center`}>
                      <feature.icon className="h-7 w-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Visual Features Section */}
      <section className="py-20 bg-gradient-to-b from-white to-blue-50/30">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/travel-planning.png"
                  alt="Travel planning interface"
                  fill
                  className="object-cover"
                />
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-600">Lập kế hoạch thông minh</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold">
                Tổ chức chuyến đi một cách chuyên nghiệp
              </h2>
              <p className="text-lg text-muted-foreground">
                Tạo lịch trình chi tiết theo từng ngày, thêm địa điểm, thời gian và ghi chú. 
                Mọi thông tin đều được sắp xếp gọn gàng, dễ theo dõi.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Lịch trình theo ngày với timeline trực quan</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Phân loại hoạt động: tham quan, ăn uống, khách sạn...</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Ước tính chi phí cho từng hoạt động</span>
                </li>
              </ul>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6 order-2 lg:order-1"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-full">
                <Camera className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-600">Kỷ niệm vô giá</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold">
                Lưu giữ từng khoảnh khắc đáng nhớ
              </h2>
              <p className="text-lg text-muted-foreground">
                Upload hình ảnh, video và tạo album cho mỗi chuyến đi. 
                Những kỷ niệm đẹp sẽ được bảo quản an toàn mãi mãi.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Upload không giới hạn ảnh và video</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Thêm caption và ghi chú cho từng ảnh</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Xem gallery theo chuyến đi hoặc tất cả</span>
                </li>
              </ul>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-1 lg:order-2"
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/travel-memories.png"
                  alt="Travel memories collage"
                  fill
                  className="object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="max-w-4xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Tại sao chọn TravelMemories?
              </h2>
              <p className="text-lg text-muted-foreground">
                Được thiết kế đặc biệt cho các cặp đôi yêu du lịch
              </p>
            </motion.div>

            <motion.div variants={staggerContainer} className="grid md:grid-cols-2 gap-4">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  className="flex items-center gap-3 p-4 rounded-lg hover:bg-blue-50/50 transition-colors"
                >
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0" />
                  <span className="font-medium">{benefit}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="py-20 bg-gradient-to-br from-primary to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="max-w-3xl mx-auto text-center space-y-8"
          >
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold">
              Sẵn sàng cho chuyến đi tiếp theo?
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-blue-100">
              Tham gia cùng hàng nghìn cặp đôi đang sử dụng TravelMemories để tạo nên những kỷ niệm đáng nhớ
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" variant="secondary" className="text-base" asChild>
                <Link href="/register">
                  Đăng ký miễn phí
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base bg-white/10 border-white text-white hover:bg-white/20" asChild>
                <Link href="/login">
                  Đã có tài khoản
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-slate-900 text-slate-300">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-primary" />
              <span className="font-semibold">TravelMemories</span>
            </div>
            <p className="text-sm">© 2024 TravelMemories. Built for love.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
