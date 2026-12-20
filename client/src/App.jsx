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
import NotFound from './pages/NotFound';
import { useAuth } from './hooks/useAuth';

function AuthenticatedShell() {
  const { user, logout } = useAuth();
  return <AppShell user={user} onLogout={logout} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedShell />}>
          <Route path="/home" element={<Home />} />
          <Route path="/create" element={<CreatePost />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="/dashboard" element={<Dashboard />} />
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
  );
}
