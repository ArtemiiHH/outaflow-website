import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check } from "@phosphor-icons/react";
export default function Signup({ minimal = false }: { minimal?: boolean }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const endpoint = "/api/subscribe";
  const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN;
  const privacy =
    import.meta.env.VITE_PRIVACY_POLICY_URL ||
    (domain && `https://${domain}/policies/privacy-policy`);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !consent) {
      setStatus("error");
      setMessage("Enter a valid email and agree to receive drop updates.");
      return;
    }
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          consent: true,
          website: new FormData(event.currentTarget).get("website"),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error();
      setStatus("success");
      setMessage("Thank you. Your signup request has been received.");
    } catch {
      setStatus("error");
      setMessage("We couldn’t save your signup. Please try again shortly.");
    }
  }
  if (status === "success")
    return (
      <div className="signup-success" role="status">
        <Check size={24} />
        <p>{message}</p>
      </div>
    );
  return (
    <form className="signup" onSubmit={submit} noValidate>
      <input
        name="website"
        type="text"
        hidden
        tabIndex={-1}
        autoComplete="off"
      />
      <label htmlFor="email" className={minimal ? "sr-only" : undefined}>
        {minimal ? "Email address" : "Get the first word."}
      </label>
      <div className="email-row">
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-describedby="signup-message"
          required
          disabled={status === "loading"}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          aria-label="Sign up for drop updates"
        >
          {status === "loading" ? "Sending…" : <ArrowUpRight size={23} />}
        </button>
      </div>
      {(!minimal || email.length > 0 || status === "error") && (
        <label className="consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            disabled={status === "loading"}
          />
          <span>
            I agree to receive outaflow drop updates by email. Unsubscribe
            anytime. {privacy && <a href={privacy}>Privacy policy</a>}
          </span>
        </label>
      )}
      <p id="signup-message" className="form-message" role="status">
        {message}
      </p>
    </form>
  );
}
