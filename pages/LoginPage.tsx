import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Role } from '../types';
import Button from '../components/Button';
import { UserIcon } from '../components/icons';

const RoleSelectionModal: React.FC<{ onSelect: (role: Role) => void; onClose: () => void }> = ({ onSelect, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl max-w-sm w-full">
                <h3 className="text-xl font-bold text-center mb-6">Choose Your Role</h3>
                <div className="space-y-4">
                    <Button onClick={() => onSelect(Role.Client)} className="w-full justify-center" size="lg">
                        I am a Client
                    </Button>
                    <Button onClick={() => onSelect(Role.Advocate)} className="w-full justify-center" variant="secondary" size="lg">
                        I am an Advocate
                    </Button>
                    <Button onClick={() => onSelect(Role.Admin)} className="w-full justify-center" variant="secondary" size="lg">
                        I am an Admin
                    </Button>
                </div>
                 <button onClick={onClose} className="w-full text-center mt-6 text-sm text-gray-500 hover:underline">
                    Cancel
                </button>
            </div>
        </div>
    );
};


const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithEmailPassword, registerWithEmailPassword, sendPasswordReset, setRole } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  // Default to registration for first-time visitors
  const [isRegisterMode, setIsRegisterMode] = useState(true);
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleAuth = async () => {
    if (!email || !password || (isRegisterMode && (!name.trim() || !phone.trim()))) {
      setError(
        isRegisterMode
          ? 'Please enter your name, mobile number, email, and password.'
          : 'Please enter both email and password.'
      );
      return;
    }

    // Enforce same password rules as Firebase: at least one uppercase and one special character
    if (
      isRegisterMode &&
      (!/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password))
    ) {
      setError(
        'Password must contain at least one uppercase letter and one special character.'
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    setInfoMessage(null);
    try {
      if (isRegisterMode) {
        await registerWithEmailPassword(name.trim(), email, password, phone.trim());
        setInfoMessage('We have sent a verification email (OTP) to your address. Please check your inbox and verify your email before signing in.');
      } else {
        await loginWithEmailPassword(email, password);
      }
      setShowRoleSelector(true);
    } catch (e: any) {
      if (isRegisterMode && e?.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please sign in instead.');
        setIsRegisterMode(false);
      } else {
        setError(e?.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleSelect = (role: Role) => {
    setRole(role);
    setShowRoleSelector(false);
    navigate(`/${role.toLowerCase()}/dashboard`);
  };

  return (
    <>
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Welcome to AdvocateConnect
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Your trusted platform for legal expertise.
            </p>
          </div>
          <form
            className="mt-8 space-y-6"
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault();
              void handleAuth();
            }}
          >
            <div className="rounded-md shadow-sm -space-y-px">
              {isRegisterMode && (
                <div>
                  <label htmlFor="name" className="sr-only">
                    Full name
                  </label>
                  <input
                    id="name"
                    name="ac-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                    placeholder="Full name"
                  />
                  <label htmlFor="phone" className="sr-only">
                    Mobile number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-t-0 border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                    placeholder="Mobile number"
                  />
                </div>
              )}
              <div>
                <label htmlFor="email" className="sr-only">
                  Email address
                </label>
                <input
                  id="email"
                    name="ac-email"
                  type="email"
                    autoComplete="off"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 ${
                    isRegisterMode ? '' : 'rounded-t-md'
                  } focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm`}
                  placeholder="Email address"
                />
              </div>
              <div>
                <label htmlFor="password" className="sr-only">
                  Password
                </label>
                <input
                  id="password"
                    name="ac-password"
                  type="password"
                  autoComplete="off"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Password"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 mt-2">
                {error}
              </p>
            )}
            {infoMessage && (
              <p className="text-sm text-emerald-600 mt-2">
                {infoMessage}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                {isRegisterMode
                  ? 'New here? Create your AdvocateConnect account.'
                  : 'Welcome back! Sign in to continue.'}
              </div>
              <button
                type="button"
                onClick={() => setIsRegisterMode(!isRegisterMode)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
              >
                {isRegisterMode ? 'Already registered? Sign in' : 'First time here? Register'}
              </button>
            </div>

            <div className="space-y-3">
              <Button
                type="submit"
                onClick={() => undefined}
                className="w-full justify-center"
                size="lg"
                leftIcon={<UserIcon />}
                disabled={submitting}
              >
                {submitting
                  ? isRegisterMode
                    ? 'Creating your account...'
                    : 'Signing you in...'
                  : isRegisterMode
                    ? 'Register'
                    : 'Sign in'}
              </Button>
              {!isRegisterMode && (
                <button
                  type="button"
                  className="w-full text-xs text-center text-indigo-600 hover:text-indigo-500"
                  onClick={async () => {
                    if (!email) {
                      setError('Please enter your registered email to reset your password.');
                      return;
                    }
                    setSubmitting(true);
                    setError(null);
                    setInfoMessage(null);
                    try {
                      await sendPasswordReset(email);
                      setInfoMessage('Password reset link has been sent to your email.');
                    } catch (e: any) {
                      setError(e.message || 'Failed to send password reset email.');
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                >
                  Forgot password?
                </button>
              )}
            </div>
          </form>
          <p className="mt-4 text-center text-xs text-gray-500">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
      {showRoleSelector && (
          <RoleSelectionModal 
              onSelect={handleRoleSelect} 
              onClose={() => setShowRoleSelector(false)} 
          />
      )}
    </>
  );
};

export default LoginPage;