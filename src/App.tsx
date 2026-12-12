/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { SiteProvider } from './context/SiteContext';
import { PublicLayout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesOverviewPage } from './pages/ServicesOverviewPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { BlogPage } from './pages/BlogPage';
import { BlogArticlePage } from './pages/BlogArticlePage';
import { ContactPage } from './pages/ContactPage';
import { LegalNoticePage, NotFoundPage, PrivacyPolicyPage } from './pages/LegalPages';
import { AdminPage } from './pages/admin/AdminPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteProvider>
        <BrowserRouter>
          <Routes>
            {/* Protected Admin Dashboard (dedicated light chrome) */}
            <Route path="/admin/*" element={<AdminPage />} />

            {/* Public Corporate Site */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/a-propos"
              element={
                <PublicLayout>
                  <AboutPage />
                </PublicLayout>
              }
            />
            <Route
              path="/services"
              element={
                <PublicLayout>
                  <ServicesOverviewPage />
                </PublicLayout>
              }
            />
            <Route
              path="/services/sites-web"
              element={
                <PublicLayout>
                  <ServiceDetailPage serviceId="sites-web" />
                </PublicLayout>
              }
            />
            <Route
              path="/services/logiciels"
              element={
                <PublicLayout>
                  <ServiceDetailPage serviceId="logiciels" />
                </PublicLayout>
              }
            />
            <Route
              path="/services/reseaux-sociaux"
              element={
                <PublicLayout>
                  <ServiceDetailPage serviceId="reseaux-sociaux" />
                </PublicLayout>
              }
            />
            <Route
              path="/portfolio"
              element={
                <PublicLayout>
                  <PortfolioPage />
                </PublicLayout>
              }
            />
            <Route
              path="/blog"
              element={
                <PublicLayout>
                  <BlogPage />
                </PublicLayout>
              }
            />
            <Route
              path="/blog/:slug"
              element={
                <PublicLayout>
                  <BlogArticlePage />
                </PublicLayout>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicLayout>
                  <ContactPage />
                </PublicLayout>
              }
            />
            <Route
              path="/mentions-legales"
              element={
                <PublicLayout>
                  <LegalNoticePage />
                </PublicLayout>
              }
            />
            <Route
              path="/politique-confidentialite"
              element={
                <PublicLayout>
                  <PrivacyPolicyPage />
                </PublicLayout>
              }
            />
            <Route
              path="*"
              element={
                <PublicLayout>
                  <NotFoundPage />
                </PublicLayout>
              }
            />
          </Routes>
        </BrowserRouter>
      </SiteProvider>
    </MotionConfig>
  );
}
