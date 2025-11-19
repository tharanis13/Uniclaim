import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ReportLost from './pages/ReportLost';
import ReportFound from './pages/ReportFound';
import Posts from './pages/Posts';
import PostDetail from './pages/PostDetail';
import MyClaims from './pages/MyClaims';
import AdminDashboard from './pages/AdminDashboard';
import Chat from './pages/Chat';
import Notifications from './pages/Notifications';
import MyPosts from './pages/MyPosts';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/report-lost" element={<ReportLost />} />
              <Route path="/report-found" element={<ReportFound />} />
              <Route path="/posts" element={<Posts />} />
              <Route path="/posts/:id" element={<PostDetail />} />
              <Route path="/my-claims" element={<MyClaims />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/chat/:claimId" element={<Chat />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/my-posts" element={<MyPosts />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;