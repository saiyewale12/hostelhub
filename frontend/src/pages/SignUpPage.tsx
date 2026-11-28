import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService';
import {
  ownerApplicationService,
  LEGAL_DOC_SUPPORTED_PLACEHOLDER,
  validateLegalDocumentFile,
} from '../services/ownerApplicationService';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Building2,
  ShieldCheck,
  User,
  ArrowRight,
  FileText,
  Upload,
  X,
} from 'lucide-react';

export default function SignUpPage() {
  const [searchParams] = useSearchParams();
  const initialIsOwner = searchParams.get('role')?.toLowerCase() === 'owner';
  const { login } = useAuth();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState<'STUDENT' | 'OWNER'>(initialIsOwner ? 'OWNER' : 'STUDENT');

  // Step state for Owner Onboarding flow: 0 = Account & Contact, 1 = Legal & Verification, 2 = Property & Location
  const [ownerStep, setOwnerStep] = useState(0);

  // Common & Step 0 fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Step 1: Legal Verification fields (Owner only)
  const [legalName, setLegalName] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [legalDocuments, setLegalDocuments] = useState<File[]>([]);
  const [docError, setDocError] = useState<string | null>(null);

  // Step 2: Property & Location fields (Owner only)
  const [propertyName, setPropertyName] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Validation for Owner steps
  const handleNextOwnerStep = () => {
    setError(null);

    if (ownerStep === 0) {
      if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
        setError('Please fill in all required personal and contact details.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (!/^[+]?[0-9 -]{10,16}$/.test(phone.trim())) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter your password.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      setOwnerStep(1);
    } else if (ownerStep === 1) {
      if (!legalName.trim() || !panNumber.trim()) {
        setError('Please provide your legal entity name and PAN number.');
        return;
      }
      if (!/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/.test(panNumber.trim())) {
        setError('Enter a valid 10-character Indian PAN number (e.g. ABCDE1234F).');
        return;
      }
      if (gstNumber.trim() && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstNumber.trim().toUpperCase())) {
        setError('Please enter a valid 15-character GSTIN or leave it blank.');
        return;
      }
      if (legalDocuments.length === 0) {
        setError('Please upload at least one legal document photo or PDF (max 5 MB each).');
        return;
      }
      setOwnerStep(2);
    }
  };

  const handleLegalDocumentSelect = (files: FileList | null) => {
    if (!files?.length) return;
    setDocError(null);
    const validFiles: File[] = [];
    for (const file of Array.from(files)) {
      const validationMsg = validateLegalDocumentFile(file);
      if (validationMsg) {
        setDocError(validationMsg);
        return;
      }
      if (!legalDocuments.some((existing) => existing.name === file.name && existing.size === file.size)) {
        validFiles.push(file);
      }
    }
    setLegalDocuments((prev) => [...prev, ...validFiles].slice(0, 10));
  };

  const removeLegalDocument = (index: number) => {
    setDocError(null);
    setLegalDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePreviousOwnerStep = () => {
    setError(null);
    setOwnerStep((prev) => Math.max(0, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // If Student signup
    if (accountType === 'STUDENT') {
      if (!name.trim() || !email.trim() || !password.trim() || !phone.trim()) {
        setError('Please fill in all required fields.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter your password.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }

      setLoading(true);
      try {
        await authService.signUp({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          role: 'STUDENT',
        });

        setSuccess('Student account created successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 1600);
      } catch (err: any) {
        if (err.response?.data?.message) {
          setError(err.response.data.message);
        } else if (err.response?.status === 400) {
          setError('Invalid details submitted. Please check the inputs.');
        } else {
          setError('An error occurred during registration. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    // If Owner signup (Step 2 final submission)
    if (!propertyName.trim() || !addressLine.trim() || !city.trim() || !state.trim() || !pinCode.trim()) {
      setError('Please fill in your property name and complete address.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pinCode.trim())) {
      setError('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    setLoading(true);
    try {
      // 1. Register user as a pending owner applicant
      await authService.signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        role: 'PENDING_OWNER',
      });

      // 2. Authenticate and persist token temporarily before GuestRoute triggers redirect
      const authUser = await authService.login({
        email: email.trim(),
        password,
      });
      localStorage.setItem('auth', JSON.stringify(authUser));

      // 3. Create, save, and submit owner application so it enters the admin verification queue immediately
      try {
        const draft = await ownerApplicationService.create();
        await ownerApplicationService.save(draft.id, {
          personalName: name.trim(),
          personalEmail: email.trim(),
          personalPhone: phone.trim(),
          legalName: legalName.trim(),
          panNumber: panNumber.trim().toUpperCase(),
          businessRegistrationNumber: businessRegistrationNumber.trim(),
          gstNumber: gstNumber.trim().toUpperCase(),
          propertyName: propertyName.trim(),
          addressLine: addressLine.trim(),
          locality: locality.trim(),
          city: city.trim(),
          state: state.trim(),
          pinCode: pinCode.trim(),
        });
        for (const docFile of legalDocuments) {
          await ownerApplicationService.uploadPhoto(draft.id, docFile, 'LEGAL_DOCUMENT');
        }
        await ownerApplicationService.submit(draft.id);
      } catch (appErr) {
        console.warn('Draft auto-creation notice:', appErr);
      }

      setSuccess('Owner registration submitted for admin verification! Redirecting to your status dashboard...');
      setTimeout(() => {
        login(authUser);
        navigate('/owner', { replace: true });
      }, 1200);
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.status === 400) {
        setError('Invalid owner details submitted. Please review the highlighted fields.');
      } else {
        setError('An error occurred during registration. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-sand-50">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-600 shadow-lg mb-4 text-white">
            {accountType === 'OWNER' ? <Building2 size={28} strokeWidth={2} /> : <UserPlus size={28} strokeWidth={2} />}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {accountType === 'OWNER' ? 'Property Owner Onboarding Registration' : 'Create your HostelHub account'}
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            {accountType === 'OWNER'
              ? 'Register your property, legal credentials, and begin verified owner onboarding'
              : 'Sign up to discover, enquire, and book verified student accommodations'}
          </p>
        </div>

        {/* Account Type Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-200/80 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setAccountType('STUDENT');
              setError(null);
            }}
            className={`flex flex-col items-center py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
              accountType === 'STUDENT'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-sm font-bold">Student / Resident</span>
            <span className="text-[11px] font-normal text-slate-500">Book rooms & beds</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAccountType('OWNER');
              setError(null);
            }}
            className={`flex flex-col items-center py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
              accountType === 'OWNER'
                ? 'bg-primary-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-sm font-bold">Hostel / PG Owner</span>
            <span className={`text-[11px] font-normal ${accountType === 'OWNER' ? 'text-white/80' : 'text-slate-500'}`}>
              Full Onboarding Form
            </span>
          </button>
        </div>

        {/* Card */}
        <div className="card p-6 sm:p-8 shadow-md bg-white border border-slate-200/80">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 mb-6 flex items-start gap-2.5">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" strokeWidth={2} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800 mb-6 flex items-start gap-2.5">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-500" strokeWidth={2} />
              <span>{success}</span>
            </div>
          )}

          {/* Owner Onboarding Multi-step Progress */}
          {accountType === 'OWNER' && (
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
                <span className={ownerStep >= 0 ? 'text-primary-700' : ''}>1. Owner Account</span>
                <span className={ownerStep >= 1 ? 'text-primary-700' : ''}>2. Legal &amp; PAN</span>
                <span className={ownerStep >= 2 ? 'text-primary-700' : ''}>3. Property Details</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-primary-700 transition-all duration-300"
                  style={{ width: `${((ownerStep + 1) / 3) * 100}%` }}
                />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ── Student Form OR Owner Step 0: Personal & Credentials ── */}
            {(accountType === 'STUDENT' || (accountType === 'OWNER' && ownerStep === 0)) && (
              <>
                {accountType === 'OWNER' && (
                  <div className="rounded-lg bg-primary-50 border border-primary-200/60 p-3 mb-4 text-xs text-primary-900 flex items-start gap-2">
                    <User size={16} className="text-primary-700 shrink-0 mt-0.5" />
                    <span>Step 1 of 3: Enter your personal contact details and password for your owner account.</span>
                  </div>
                )}

                <div>
                  <label className="label" htmlFor="name">
                    {accountType === 'OWNER' ? 'Property Owner / Legal Contact Name *' : 'Full Name *'}
                  </label>
                  <input
                    id="name"
                    type="text"
                    className="input"
                    placeholder={accountType === 'OWNER' ? 'e.g. Rajesh Sharma' : 'e.g. John Doe'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div>
                  <label className="label" htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div>
                  <label className="label" htmlFor="phone">Mobile / Phone Number *</label>
                  <input
                    id="phone"
                    type="tel"
                    className="input"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label" htmlFor="password">Password *</label>
                    <input
                      id="password"
                      type="password"
                      className="input"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="confirmPassword">Confirm Password *</label>
                    <input
                      id="confirmPassword"
                      type="password"
                      className="input"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                {accountType === 'OWNER' ? (
                  <button
                    type="button"
                    onClick={handleNextOwnerStep}
                    className="btn-primary w-full py-3 mt-4 flex items-center justify-center gap-2"
                  >
                    Continue to Legal Verification <ArrowRight size={16} />
                  </button>
                ) : (
                  <button type="submit" className="btn-primary w-full py-3 mt-4" disabled={loading}>
                    {loading ? 'Creating Student Account...' : 'Create Student Account'}
                  </button>
                )}
              </>
            )}

            {/* ── Owner Step 1: Legal & Business Identity ── */}
            {accountType === 'OWNER' && ownerStep === 1 && (
              <div className="space-y-4">
                <div className="rounded-lg bg-primary-50 border border-primary-200/60 p-3 mb-2 text-xs text-primary-900 flex items-start gap-2">
                  <ShieldCheck size={16} className="text-primary-700 shrink-0 mt-0.5" />
                  <span>Step 2 of 3: Provide legal business credentials for Super-Admin KYC verification.</span>
                </div>

                <div>
                  <label className="label" htmlFor="legalName">Legal Business / Entity Name *</label>
                  <input
                    id="legalName"
                    type="text"
                    className="input"
                    placeholder="e.g. Sharma Hospitality LLP / Individual Name"
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div>
                  <label className="label" htmlFor="panNumber">Permanent Account Number (PAN) *</label>
                  <input
                    id="panNumber"
                    type="text"
                    className="input uppercase"
                    maxLength={10}
                    placeholder="ABCDE1234F"
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                    disabled={loading}
                    required
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    10-character alphanumeric PAN used for tax and identity verification.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label" htmlFor="bizReg">Business Reg. Number (Optional)</label>
                    <input
                      id="bizReg"
                      type="text"
                      className="input"
                      placeholder="e.g. ROC / Trade License"
                      value={businessRegistrationNumber}
                      onChange={(e) => setBusinessRegistrationNumber(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="gstin">GSTIN (Optional)</label>
                    <input
                      id="gstin"
                      type="text"
                      className="input uppercase"
                      maxLength={15}
                      placeholder="e.g. 27ABCDE1234F1Z5"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Legal Documents Upload (PDF / Image, Max 5 MB) */}
                <div>
                  <label className="label" htmlFor="legalDocumentsInput">
                    Legal Verification Documents (PDF or Image) *
                  </label>
                  <p className="text-[11px] text-slate-600 mb-2 bg-sand-50 border border-secondary-200 rounded-lg px-3 py-2">
                    {LEGAL_DOC_SUPPORTED_PLACEHOLDER}
                  </p>
                  <label
                    htmlFor="legalDocumentsInput"
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center cursor-pointer hover:border-primary-600 hover:bg-primary-50/30 transition-colors"
                  >
                    <Upload size={22} className="text-primary-700 mb-1.5" />
                    <span className="text-xs font-bold text-primary-700">
                      Click to upload legal document photos or PDFs
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      Accepted formats: PDF, JPG, PNG, WebP · Maximum 5 MB per file
                    </span>
                    <input
                      id="legalDocumentsInput"
                      type="file"
                      multiple
                      accept=".pdf,application/pdf,image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={loading}
                      onChange={(e) => {
                        handleLegalDocumentSelect(e.target.files);
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>

                  {docError && (
                    <p role="alert" className="mt-2 text-xs font-semibold text-red-700 flex items-center gap-1.5">
                      <AlertCircle size={14} className="shrink-0" />
                      <span>{docError}</span>
                    </p>
                  )}

                  {legalDocuments.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {legalDocuments.map((doc, idx) => (
                        <li
                          key={`${doc.name}-${doc.size}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText size={15} className="text-primary-700 shrink-0" />
                            <span className="font-semibold text-slate-800 truncate">{doc.name}</span>
                            <span className="shrink-0 rounded bg-sand-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                              {doc.type === 'application/pdf' || doc.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'IMAGE'} ·{' '}
                              {(doc.size / (1024 * 1024)).toFixed(2)} MB
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeLegalDocument(idx)}
                            className="text-slate-400 hover:text-red-700 p-1"
                            aria-label={`Remove ${doc.name}`}
                          >
                            <X size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handlePreviousOwnerStep}
                    className="btn-secondary w-1/3 py-3"
                    disabled={loading}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextOwnerStep}
                    className="btn-primary w-2/3 py-3 flex items-center justify-center gap-2"
                  >
                    Continue to Property Location <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* ── Owner Step 2: Property Details & Address ── */}
            {accountType === 'OWNER' && ownerStep === 2 && (
              <div className="space-y-4">
                <div className="rounded-lg bg-primary-50 border border-primary-200/60 p-3 mb-2 text-xs text-primary-900 flex items-start gap-2">
                  <Building2 size={16} className="text-primary-700 shrink-0 mt-0.5" />
                  <span>Step 3 of 3: Enter your property name and address to initialize your onboarding file.</span>
                </div>

                <div>
                  <label className="label" htmlFor="propertyName">Property / Hostel / PG Name *</label>
                  <input
                    id="propertyName"
                    type="text"
                    className="input"
                    placeholder="e.g. Sunrise Luxury Student Living"
                    value={propertyName}
                    onChange={(e) => setPropertyName(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div>
                  <label className="label" htmlFor="addressLine">Street Address *</label>
                  <input
                    id="addressLine"
                    type="text"
                    className="input"
                    placeholder="e.g. Plot 42, Knowledge Park III"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label" htmlFor="locality">Locality / Landmark</label>
                    <input
                      id="locality"
                      type="text"
                      className="input"
                      placeholder="Near Metro Station / University"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="city">City *</label>
                    <input
                      id="city"
                      type="text"
                      className="input"
                      placeholder="e.g. Bengaluru, Pune, Delhi"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label" htmlFor="state">State *</label>
                    <input
                      id="state"
                      type="text"
                      className="input"
                      placeholder="e.g. Karnataka, Maharashtra"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="pinCode">6-Digit PIN Code *</label>
                    <input
                      id="pinCode"
                      type="text"
                      maxLength={6}
                      className="input"
                      placeholder="560001"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={handlePreviousOwnerStep}
                    className="btn-secondary w-1/3 py-3"
                    disabled={loading}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="btn-primary w-2/3 py-3 shadow-md flex items-center justify-center gap-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Submitting Onboarding...
                      </>
                    ) : (
                      'Complete Owner Onboarding'
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Footer Link */}
        <div className="text-center text-sm text-gray-600 mt-6 space-y-2">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold underline">
              Sign in
            </Link>
          </p>
          <p>
            <Link to="/" className="text-gray-500 hover:text-gray-700 text-xs inline-flex items-center gap-1 justify-center">
              <ArrowLeft size={12} strokeWidth={2} /> Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
