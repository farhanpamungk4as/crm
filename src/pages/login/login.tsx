import React, { useState } from "react";
import { Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLogin } from "../../hooks/useAuth";
import favicon from "../../../src/assets/udn-logo.png";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const loginMutation = useLogin();

  const handleLogin = () => {
    if (!usernameOrEmail || !password) {
      setErrorMessage("Please fill in all fields");
      return;
    }

    setErrorMessage("");
    setIsLoading(true);

    loginMutation.mutate(
      {
        username_or_email: usernameOrEmail,
        password: password,
      },
      {
        onError: (error: any) => {
          setIsLoading(false);
          setErrorMessage(
            error?.response?.data?.message ||
              "Invalid username or password. Please try again."
          );
        },
        onSuccess: (response: any) => {
          setIsLoading(false);
          setErrorMessage("");
          const userData = response?.data || response;
          if (userData.token) {
            localStorage.setItem("token", userData.token);
          }
          localStorage.setItem("user_data", JSON.stringify(userData));
          navigate("/dashboard");
        },
      }
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: 'var(--theme-bg-primary)' }}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full blur-3xl animate-float" style={{ backgroundColor: 'var(--theme-text-primary)', opacity: 0.02 }} />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full blur-3xl animate-float-delayed" style={{ backgroundColor: 'var(--theme-text-primary)', opacity: 0.03 }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl" style={{ background: `linear-gradient(to bottom right, var(--theme-text-primary), transparent)`, opacity: 0.01 }} />
      </div>

      {/* Main Content */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo Section */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-3xl mb-6 hover:scale-105 transition-all duration-300" style={{ 
            backgroundColor: 'var(--theme-bg-card)', 
            boxShadow: 'var(--theme-shadow-lg)' 
          }}>
            <img
              src={favicon}
              alt="Unirama Logo"
              className="w-20 h-20 object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold mb-2 tracking-tight" style={{ color: 'var(--theme-text-primary)' }}>
            Selamat Datang
          </h1>
          <p className="text-sm font-medium" style={{ color: 'var(--theme-text-secondary)' }}>
            Masuk ke CRM GO
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-3xl p-8 backdrop-blur-sm animate-slide-up" style={{ 
          backgroundColor: 'var(--theme-bg-card)', 
          boxShadow: 'var(--theme-shadow-xl)',
          border: '1px solid var(--theme-border-primary)'
        }}>
          <div className="space-y-6">
            {/* Email/Username Input */}
            <div className="space-y-2 animate-fade-in-delayed">
              <label className="block text-sm font-semibold ml-1" style={{ color: 'var(--theme-text-primary)' }}>
                Email atau Username
              </label>
              <div className="relative group">
                <div
                  className="absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300"
                  style={{ 
                    color: focusedField === "email" ? 'var(--theme-text-primary)' : 'var(--theme-text-tertiary)'
                  }}
                >
                  <Mail size={20} strokeWidth={2} />
                </div>
                <input
                  type="text"
                  placeholder="masukkan email atau username"
                  value={usernameOrEmail}
                  onChange={(e) => {
                    setUsernameOrEmail(e.target.value);
                    setErrorMessage("");
                  }}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-12 pr-4 py-3.5 border-2 rounded-xl transition-all duration-300 focus:outline-none"
                  style={{
                    backgroundColor: focusedField === "email" ? 'var(--theme-bg-card)' : 'var(--theme-bg-hover)',
                    borderColor: focusedField === "email" ? 'var(--theme-border-focus)' : 'transparent',
                    color: 'var(--theme-text-primary)',
                    boxShadow: focusedField === "email" ? 'var(--theme-shadow-md)' : 'none'
                  }}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2 animate-fade-in-delayed-2">
              <label className="block text-sm font-semibold ml-1" style={{ color: 'var(--theme-text-primary)' }}>
                Password
              </label>
              <div className="relative group">
                <div
                  className="absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300"
                  style={{ 
                    color: focusedField === "password" ? 'var(--theme-text-primary)' : 'var(--theme-text-tertiary)'
                  }}
                >
                  <Lock size={20} strokeWidth={2} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="masukkan password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMessage("");
                  }}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-12 pr-12 py-3.5 border-2 rounded-xl transition-all duration-300 focus:outline-none"
                  style={{
                    backgroundColor: focusedField === "password" ? 'var(--theme-bg-card)' : 'var(--theme-bg-hover)',
                    borderColor: focusedField === "password" ? 'var(--theme-border-focus)' : 'transparent',
                    color: 'var(--theme-text-primary)',
                    boxShadow: focusedField === "password" ? 'var(--theme-shadow-md)' : 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-all duration-300 hover:scale-110"
                  style={{ color: 'var(--theme-text-tertiary)' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--theme-text-primary)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--theme-text-tertiary)'}
                >
                  {showPassword ? (
                    <EyeOff size={20} strokeWidth={2} />
                  ) : (
                    <Eye size={20} strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="border-2 rounded-xl p-4 flex items-start gap-3 animate-shake" style={{
                backgroundColor: 'var(--theme-red-100)',
                borderColor: 'var(--theme-red-100)'
              }}>
                <AlertCircle className="flex-shrink-0 mt-0.5" size={20} style={{ color: 'var(--theme-red-600)' }} />
                <p className="text-sm font-medium" style={{ color: 'var(--theme-red-600)' }}>{errorMessage}</p>
              </div>
            )}

            {/* Forgot Password */}
            <div className="flex justify-end animate-fade-in-delayed-3">
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-sm font-semibold transition-colors duration-300 hover:underline underline-offset-2"
                style={{ color: 'var(--theme-text-secondary)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--theme-text-primary)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--theme-text-secondary)'}
              >
                Lupa password?
              </button>
            </div>

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl font-semibold disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 group hover:-translate-y-0.5 active:translate-y-0 animate-fade-in-delayed-4"
              style={{
                backgroundColor: isLoading ? 'var(--theme-text-tertiary)' : 'var(--theme-emerald-500)',
                color: 'var(--theme-text-inverse)',
                boxShadow: 'var(--theme-shadow-lg)'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = 'var(--theme-emerald-600)';
                  e.currentTarget.style.boxShadow = 'var(--theme-shadow-xl)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = 'var(--theme-emerald-500)';
                  e.currentTarget.style.boxShadow = 'var(--theme-shadow-lg)';
                }
              }}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    borderTopColor: 'white'
                  }} />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <span>Masuk</span>
                  <ArrowRight
                    size={20}
                    className="group-hover:translate-x-1 transition-transform duration-300"
                  />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer Help Text */}
        <div className="text-center mt-8 animate-fade-in-delayed-5">
          <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
            Butuh bantuan?{" "}
            <a
              href="/support"
              className="font-semibold transition-colors duration-300 hover:underline underline-offset-2"
              style={{ color: 'var(--theme-text-primary)' }}
            >
              Hubungi Support
            </a>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -30px) scale(1.1); }
        }

        @keyframes float-delayed {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-30px, 30px) scale(1.1); }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .animate-float {
          animation: float 20s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 25s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-fade-in-delayed {
          animation: fade-in 0.6s ease-out 0.1s both;
        }

        .animate-fade-in-delayed-2 {
          animation: fade-in 0.6s ease-out 0.2s both;
        }

        .animate-fade-in-delayed-3 {
          animation: fade-in 0.6s ease-out 0.3s both;
        }

        .animate-fade-in-delayed-4 {
          animation: fade-in 0.6s ease-out 0.4s both;
        }

        .animate-fade-in-delayed-5 {
          animation: fade-in 0.6s ease-out 0.5s both;
        }

        .animate-fade-in-delayed-6 {
          animation: fade-in 0.6s ease-out 0.6s both;
        }

        .animate-fade-in-delayed-7 {
          animation: fade-in 0.6s ease-out 0.7s both;
        }

        .animate-slide-up {
          animation: slide-up 0.7s ease-out;
        }

        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;