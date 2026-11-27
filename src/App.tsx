import { useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import { SavedProvider } from './lib/saved'
import { ToastProvider } from './lib/toast'
import { Layout } from './components/Layout'
import { RequireAdmin, RequireAuth, RequireLandlord } from './components/guards'
import { HomePage } from './pages/Home'
import { ListPropertyPage } from './pages/ListProperty'
import { SellHomePage } from './pages/SellHome'
import { AgentsPage } from './pages/Agents'
import { RecommendTenantPage } from './pages/RecommendTenant'
import { SearchPage } from './pages/Search'
import { ListingDetailPage } from './pages/ListingDetail'
import { LoginPage } from './pages/Login'
import { DashboardPage } from './pages/Dashboard'
import { NewListingPage } from './pages/NewListing'
import { InboxPage } from './pages/Inbox'
import { ChatPage } from './pages/Chat'
import { SavedPage } from './pages/Saved'
import { ProfilePage } from './pages/Profile'
import { AdminPage } from './pages/Admin'
import { SupportPage } from './pages/Support'
import { SafetyPage } from './pages/Safety'
import { LegalPage } from './pages/Legal'
import { NotFoundPage } from './pages/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ToastProvider>
          <SavedProvider>
            <ScrollToTop />
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="list-your-property" element={<ListPropertyPage />} />
                <Route path="sell-your-home" element={<SellHomePage />} />
                <Route path="agents" element={<AgentsPage />} />
                <Route path="recommend-tenant" element={<RecommendTenantPage />} />
                <Route path="listing/:id" element={<ListingDetailPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="support" element={<SupportPage />} />
                <Route path="safety" element={<SafetyPage />} />
                <Route path="legal" element={<LegalPage />} />

                <Route
                  path="saved"
                  element={
                    <RequireAuth>
                      <SavedPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="inbox"
                  element={
                    <RequireAuth>
                      <InboxPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="inbox/:id"
                  element={
                    <RequireAuth>
                      <ChatPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="profile"
                  element={
                    <RequireAuth>
                      <ProfilePage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="dashboard"
                  element={
                    <RequireAuth>
                      <RequireLandlord>
                        <DashboardPage />
                      </RequireLandlord>
                    </RequireAuth>
                  }
                />
                <Route
                  path="dashboard/new"
                  element={
                    <RequireAuth>
                      <RequireLandlord>
                        <NewListingPage />
                      </RequireLandlord>
                    </RequireAuth>
                  }
                />
                <Route
                  path="dashboard/edit/:id"
                  element={
                    <RequireAuth>
                      <RequireLandlord>
                        <NewListingPage />
                      </RequireLandlord>
                    </RequireAuth>
                  }
                />
                <Route
                  path="admin"
                  element={
                    <RequireAuth>
                      <RequireAdmin>
                        <AdminPage />
                      </RequireAdmin>
                    </RequireAuth>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </SavedProvider>
        </ToastProvider>
      </AuthProvider>
    </HashRouter>
  )
}
