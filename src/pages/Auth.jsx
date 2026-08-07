import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { useState } from "react";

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
      // Map generic "Invalid password" from Convex to a clearer message during signUp if needed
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-paper)] p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl overflow-hidden">
        <div className="bg-[var(--color-primary)] p-6 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">BillBhasha</h1>
          <p className="text-white/80">Invoice Management for Indian SMEs</p>
        </div>
        <div className="p-8">
          <h2 className="text-2xl font-semibold mb-6 text-center">
            {step === "signIn" ? "Sign In" : "Create Account"}
          </h2>
          <div className="text-xs text-gray-500 mb-2">
            Debug: isAuth: {String(isAuthenticated)}, isLoading: {String(isLoading)}
          </div>
          {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[var(--color-primary)] text-white rounded-lg p-3 font-semibold hover:bg-teal-800 transition shadow-lg shadow-teal-900/20 mt-2 disabled:opacity-50"
            >
              {isSubmitting ? "Processing..." : (step === "signIn" ? "Sign In" : "Sign Up")}
            </button>
          </form>
          <div className="mt-6 text-center text-sm">
            {step === "signIn" ? (
              <p className="text-gray-600">Don't have an account? <button onClick={() => setStep("signUp")} className="text-[var(--color-primary)] font-semibold ml-1">Sign Up</button></p>
            ) : (
              <p className="text-gray-600">Already have an account? <button onClick={() => setStep("signIn")} className="text-[var(--color-primary)] font-semibold ml-1">Sign In</button></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
