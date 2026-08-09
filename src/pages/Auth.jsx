import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export default function Auth() {
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [step, setStep] = useState("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      if (step === "signIn") {
        await signIn("password", { email, password, flow: "signIn" });
      } else {
        await signIn("password", { email, password, flow: "signUp" });
      }
    } catch (err) {
      console.error("Auth error:", err);
      if (err.message === "Invalid password" && step === "signUp") {
        setError("Password must be at least 8 characters long.");
      } else if (err.message === "Invalid password" && step === "signIn") {
        setError("Incorrect email or password.");
      } else {
        setError(err.message || "Authentication failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signIn("google");
    } catch (err) {
      console.error("Google Auth error:", err);
      setError("Google authentication failed. Please ensure API keys are configured.");
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-white font-sans">
      
      {/* LEFT SIDE - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-24 xl:px-32 relative">
        {/* Logo Header */}
        <div className="absolute top-8 left-8 sm:left-12 lg:left-24 xl:left-32 flex items-center gap-2">
          <div className="bg-[var(--color-saffron)] text-black w-8 h-8 rounded flex items-center justify-center font-bold text-lg">
            ₹
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900">BillBhasha</span>
        </div>

        <div className="max-w-md w-full mx-auto">
          <h1 className="text-4xl font-semibold text-gray-900 mb-2">
            {step === "signIn" ? "Welcome back" : "Create an account"}
          </h1>
          <p className="text-gray-500 mb-8">
            {step === "signIn" ? "Sign in to manage your invoices and business." : "Sign up to start managing your business with confidence."}
          </p>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm border border-red-100">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-gray-200 rounded-lg p-3.5 focus:ring-2 focus:ring-gray-900 outline-none transition shadow-sm text-gray-900 placeholder:text-gray-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                minLength={8}
                className="w-full border border-gray-200 rounded-lg p-3.5 focus:ring-2 focus:ring-gray-900 outline-none transition shadow-sm text-gray-900 placeholder:text-gray-400"
                required
              />
            </div>
            
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#111111] text-white rounded-lg p-3.5 font-medium hover:bg-black transition shadow-sm mt-2 disabled:opacity-70"
            >
              {isSubmitting ? "Processing..." : (step === "signIn" ? "Sign In" : "Sign Up")}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-400 uppercase tracking-wider text-xs font-semibold">OR</span>
            </div>
          </div>

          <button 
            onClick={handleGoogleSignIn}
            className="w-full bg-white border border-gray-200 text-gray-700 rounded-lg p-3.5 font-medium hover:bg-gray-50 transition shadow-sm flex items-center justify-center gap-3"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z"/>
                <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z"/>
                <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z"/>
                <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z"/>
              </g>
            </svg>
            Continue with Google
          </button>

          <div className="mt-8 text-center text-sm">
            {step === "signIn" ? (
              <p className="text-gray-600">Don't have an account? <button onClick={() => setStep("signUp")} className="text-gray-900 font-bold ml-1 hover:underline">Sign Up</button></p>
            ) : (
              <p className="text-gray-600">Already have an account? <button onClick={() => setStep("signIn")} className="text-gray-900 font-bold ml-1 hover:underline">Sign In</button></p>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Image Banner */}
      <div className="hidden lg:flex lg:flex-1 relative">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80)' }}
        ></div>
        <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-[2px]"></div>
        
        <div className="relative z-10 flex flex-col justify-end p-16 w-full max-w-2xl text-white">
          <div className="bg-[var(--color-saffron)] text-black w-14 h-14 rounded-xl flex items-center justify-center font-bold text-3xl mb-8">
            ₹
          </div>
          
          <h2 className="text-5xl font-bold leading-tight mb-8">
            Manage your business <br/>
            <span className="text-white">with confidence.</span>
          </h2>
          
          <p className="text-xl text-gray-200 mb-10">
            Create, track and manage invoices in one simple place.
          </p>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="bg-[var(--color-saffron)] rounded-full w-8 h-8 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 text-black" />
              </div>
              <div>
                <h4 className="font-bold text-lg">Simple invoice management</h4>
                <p className="text-gray-300">Built for Indian small businesses</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-[var(--color-saffron)] rounded-full w-8 h-8 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 text-black" />
              </div>
              <div>
                <h4 className="font-bold text-lg">Track your payments</h4>
                <p className="text-gray-300">Stay on top of your business finances</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-[var(--color-saffron)] rounded-full w-8 h-8 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 text-black" />
              </div>
              <div>
                <h4 className="font-bold text-lg">Everything in one place</h4>
                <p className="text-gray-300">Clients, invoices and records together</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}
