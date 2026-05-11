import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Role } from '../types';
import { LogOutIcon, UserIcon } from './icons';
import ProfileModal from './ProfileModal';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [isProfileModalOpen, setProfileModalOpen] = useState(false);

  const getNavLinks = (role: Role) => {
    switch (role) {
      case Role.Client:
        return [
          { name: 'Dashboard', path: '/client/dashboard' },
          { name: 'Find Advocates', path: '/advocates' },
        ];
      case Role.Advocate:
        return [
          { name: 'Dashboard', path: '/advocate/dashboard' },
        ];
      case Role.Admin:
        return [
          { name: 'Dashboard', path: '/admin/dashboard' },
          { name: 'Manage Advocates', path: '/admin/manage-advocates' },
          { name: 'All Bookings', path: '/admin/all-bookings' },
        ];
      default:
        return [];
    }
  };

  const navLinks = user ? getNavLinks(user.role) : [];

  return (
    <>
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-teal-600">
                AdvocateConnect
              </Link>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              {user && navLinks.map(link => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) =>
                    `text-base font-medium text-slate-600 hover:text-teal-600 ${isActive ? 'text-teal-600 border-b-2 border-teal-600' : ''}`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center">
              {user ? (
                <div className="flex items-center space-x-4">
                   <button onClick={() => setProfileModalOpen(true)} className="flex items-center space-x-2 rounded-full p-1 transition-colors hover:bg-slate-100" title="Change Profile Picture">
                      <img className="h-8 w-8 rounded-full" src={user.avatarUrl} alt={user.name} />
                      <span className="text-slate-700 font-medium hidden sm:block">{user.name}</span>
                   </button>
                  <button
                    onClick={logout}
                    className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    title="Logout"
                  >
                    <LogOutIcon className="h-6 w-6" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="text-base font-medium text-slate-600 hover:text-teal-600 flex items-center">
                  <UserIcon className="h-5 w-5 mr-1" />
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
      {isProfileModalOpen && <ProfileModal isOpen={isProfileModalOpen} onClose={() => setProfileModalOpen(false)} />}
    </>
  );
};

export default Header;
