import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import type { AuthUserState } from '../../context/SiteContext';

interface AdminAuthViewProps {
  needsSetup: boolean;
  defaultEmail: string;
  onAuthenticated: (token: string, user: AuthUserState) => void;
}

export const AdminAuthView: React.FC<AdminAuthViewProps> = ({
  needsSetup,
  defaultEmail,
  onAuthenticated,
}) => {
  const [email, setEmail] = useState(defaultEmail || 'admin@einsofdigit.gn');
  const [name, setName] = useState('Administrateur EINSOF DIGIT');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), name: name.trim(), password }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        token?: string;
        user?: AuthUserState;
        error?: string;
      };
      if (!res.ok || !json.token || !json.user) {
        setError(json.error || 'Échec de l’initialisation du compte administrateur.');
        return;
      }
      onAuthenticated(json.token, json.user);
    } catch {
      setError('Erreur réseau lors de la configuration.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
          otpCode: requires2FA ? otpCode.trim() : undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        token?: string;
        user?: AuthUserState;
        requires2FA?: boolean;
        error?: string;
      };
      if (json.requires2FA) {
        setRequires2FA(true);
        return;
      }
      if (!res.ok || !json.token || !json.user) {
        setError(json.error || 'Identifiants invalides.');
        return;
      }
      onAuthenticated(json.token, json.user);
    } catch {
      setError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex flex-col justify-center items-center px-5 py-12">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] p-8 sm:p-10 shadow-[0_14px_40px_rgba(17,17,17,0.06)]">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="font-serif text-xl font-bold tracking-[0.04em] text-[#0B0D12]">
            EINSOF <span className="text-[#C89B2B]">DIGIT</span>
          </Link>
          <span className="text-xs text-[#8C6812] font-medium">Administration</span>
        </div>

        {needsSetup ? (
          <form onSubmit={handleBootstrap} className="space-y-4">
            <div className="flex items-center gap-2 text-[#8C6812] text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Première configuration sécurisée
            </div>
            <h1 className="font-serif text-2xl font-semibold text-[#0B0D12]">
              Créer le compte administrateur
            </h1>
            <p className="text-xs text-[#5B616E] leading-relaxed">
              Définissez les identifiants du compte administrateur principal. Le mot de passe est immédiatement haché sur le serveur et ce formulaire se verrouille dès validation.
            </p>

            {error && (
              <div role="alert" className="p-3 bg-[#F5F6F8] border border-[#0B0D12] text-xs text-[#0B0D12]">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="setup-name" className="block text-xs font-semibold text-[#0B0D12] mb-1">
                Nom affiché
              </label>
              <input
                id="setup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="setup-email" className="block text-xs font-semibold text-[#0B0D12] mb-1">
                Adresse e-mail administrateur
              </label>
              <input
                id="setup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="setup-password" className="block text-xs font-semibold text-[#0B0D12] mb-1">
                Mot de passe (8 caractères min.)
              </label>
              <input
                id="setup-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="setup-confirm" className="block text-xs font-semibold text-[#0B0D12] mb-1">
                Confirmer le mot de passe
              </label>
              <input
                id="setup-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold-fill w-full py-3 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer disabled:opacity-60 mt-2"
            >
              {loading ? 'Initialisation…' : 'Activer l’accès administrateur'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex items-center gap-2 text-[#8C6812] text-xs font-semibold">
              <Lock className="w-4 h-4" aria-hidden="true" />
              Accès protégé
            </div>
            <h1 className="font-serif text-2xl font-semibold text-[#0B0D12]">
              Connexion au tableau de bord
            </h1>
            <p className="text-xs text-[#5B616E]">
              Réservé aux administrateurs et rédacteurs d’EINSOF DIGIT.
            </p>

            {error && (
              <div role="alert" className="p-3 bg-[#F5F6F8] border border-[#0B0D12] text-xs text-[#0B0D12]">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#0B0D12] mb-1">
                Adresse e-mail
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#0B0D12] mb-1">
                Mot de passe
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] text-sm focus:border-[#C89B2B] focus:outline-none"
              />
            </div>

            {requires2FA && (
              <div>
                <label htmlFor="login-otp" className="block text-xs font-semibold text-[#0B0D12] mb-1">
                  Code de double authentification (6 chiffres)
                </label>
                <input
                  id="login-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  className="w-full px-3.5 py-2.5 border border-[#C89B2B] text-sm tracking-widest tabular-nums focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold-fill w-full py-3 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold cursor-pointer disabled:opacity-60 mt-2"
            >
              {loading ? 'Vérification…' : requires2FA ? 'Valider le code 2FA' : 'Se connecter'}
            </button>
          </form>
        )}

        <div className="mt-8 pt-5 border-t border-[#E5E7EB]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#5B616E] hover:text-[#0B0D12]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour au site public
          </Link>
        </div>
      </div>
    </div>
  );
};
