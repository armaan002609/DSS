import { useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CartProvider } from "@/context/CartContext";
import { ToastProvider } from "@/context/ToastContext";
import {
  AuthPage,
  CertificateVerifyPage,
  DashboardPage,
  PaymentPage,
} from "@/pages/CheckoutAndPortalPages";
import { AboutPage, ContactPage, LegalPage, TeamPage } from "@/pages/CompanyPages";
import { CourseDetailPage } from "@/pages/CourseDetailPage";
import { CoursesPage } from "@/pages/CoursesPage";
import { HomePage } from "@/pages/HomePage";
import { InternshipsPage } from "@/pages/InternshipsPage";
import { ServicesPage } from "@/pages/ServicesPage";

/** Global responsive --u token + smooth-scroll Lenis lifecycle across all routes. */
function LayoutController() {
  const { pathname } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const syncUnit = () => {
      const cw = root.clientWidth;
      const ch = window.innerHeight;
      const u = cw > 820 ? Math.min(cw / 1440, Math.max(0.76, ch / 880)) : Math.min(cw / 390, 1.5);
      root.style.setProperty("--u", `${u}px`);
    };
    syncUnit();
    window.addEventListener("resize", syncUnit);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    if (!reduceMotion) {
      const lenis = new Lenis({ lerp: 0.067, wheelMultiplier: 1, smoothWheel: true });
      lenisRef.current = lenis;
      const tick = (t: number) => {
        lenis.raf(t);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncUnit);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <CartProvider>
          <BrowserRouter>
            <LayoutController />
            <div className="nw-shell flex flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/courses" element={<CoursesPage />} />
                  <Route path="/courses/:slug" element={<CourseDetailPage />} />
                  <Route path="/courses/:slug/roadmap" element={<CourseDetailPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/services/:slug" element={<ServicesPage />} />
                  <Route path="/internships" element={<InternshipsPage />} />
                  <Route path="/internships/:slug" element={<InternshipsPage />} />

                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/resources/who-we-are" element={<AboutPage />} />
                  <Route path="/resources/team" element={<TeamPage />} />
                  <Route path="/resources/campus-ambassador" element={<LegalPage type="ambassador" />} />
                  <Route path="/resources/blogs" element={<LegalPage type="blogs" />} />
                  <Route path="/resources/privacy-policy" element={<LegalPage type="privacy" />} />
                  <Route path="/resources/terms-conditions" element={<LegalPage type="terms" />} />
                  <Route path="/contact" element={<ContactPage />} />

                  <Route path="/verify-certificate" element={<CertificateVerifyPage />} />
                  <Route path="/payment" element={<PaymentPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/login" element={<AuthPage mode="login" />} />
                  <Route path="/signup" element={<AuthPage mode="signup" />} />

                  {/* Legacy SEO Redirects preserved from .htaccess */}
                  <Route path="/Cyber-Security" element={<Navigate to="/courses/cyber-security" replace />} />
                  <Route path="/Ethical-Hacking" element={<Navigate to="/courses/ethical-hacking" replace />} />
                  <Route path="/Full-Stack-Development" element={<Navigate to="/courses/full-stack-development" replace />} />
                  <Route path="/Mobile-App-Development" element={<Navigate to="/courses/mobile-app-development" replace />} />
                  <Route path="/Privacy-Policy" element={<Navigate to="/resources/privacy-policy" replace />} />
                  <Route path="/Terms-Conditions" element={<Navigate to="/resources/terms-conditions" replace />} />
                  <Route path="/Who-We-Are" element={<Navigate to="/resources/who-we-are" replace />} />
                  <Route path="/Contact-Us" element={<Navigate to="/contact" replace />} />

                  <Route path="*" element={<HomePage />} />
                </Routes>
              </main>
              <Footer />
              <CartDrawer />
            </div>
          </BrowserRouter>
        </CartProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
