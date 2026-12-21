import { Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import PlaceholderPage from './components/PlaceholderPage';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import NotFound from './pages/NotFound';
import LostFoundFeed from './pages/LostFoundFeed';
import LostFoundDetail from './pages/LostFoundDetail';
import CreateLostFound from './pages/CreateLostFound';
import TeamsFeed from './pages/TeamsFeed';
import TeamDetail from './pages/TeamDetail';
import CreateTeam from './pages/CreateTeam';
import Study from './pages/Study';
import { useAuth } from './hooks/useAuth';

function AuthenticatedShell() {
  const { user, logout } = useAuth();
  return <AppShell user={user} onLogout={logout} />;
}

export default function App() {
  return (
    <>
      <div className="app-bg" aria-hidden="true" />
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AuthenticatedShell />}>
              <Route path="/home" element={<Home />} />
              <Route path="/study" element={<Study />} />
              <Route path="/create" element={<CreatePost />} />
              <Route path="/post/:id/edit" element={<CreatePost />} />
              <Route path="/post/:id" element={<PostDetail />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/lost-found" element={<LostFoundFeed />} />
              <Route path="/lost-found/:id/edit" element={<CreateLostFound />} />
              <Route path="/lost-found/:id" element={<LostFoundDetail />} />
              <Route path="/create/lost-found" element={<CreateLostFound />} />
              <Route path="/teams" element={<TeamsFeed />} />
              <Route path="/teams/:id/edit" element={<CreateTeam />} />
              <Route path="/teams/:id" element={<TeamDetail />} />
              <Route path="/create/team" element={<CreateTeam />} />
              <Route element={<ProtectedRoute adminOnly />}>
                <Route
                  path="/admin"
                  element={
                    <PlaceholderPage
                      title="Admin"
                      subtitle="Reports, users and campus stats"
                      description="Moderation tools arrive in a later build slice."
                    />
                  }
                />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
}
