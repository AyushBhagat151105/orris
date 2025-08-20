"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";

export function SignInForm() {
    const { signIn } = useAuthActions();
    const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
    const [submitting, setSubmitting] = useState(false);

    return (
        <div className="auth-card max-w-md mx-auto">
            <h1 className="auth-header">
                {flow === "signIn" ? "Welcome back" : "Create an account"}
            </h1>
            <p className="auth-subheader">
                {flow === "signIn"
                    ? "Sign in to continue to TimeTracker Pro"
                    : "Sign up and get started instantly"}
            </p>

            <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitting(true);
                    const formData = new FormData(e.target as HTMLFormElement);
                    formData.set("flow", flow);
                    void signIn("password", formData).catch((error) => {
                        let toastTitle = "";
                        if (error.message.includes("Invalid password")) {
                            toastTitle = "Invalid password. Please try again.";
                        } else {
                            toastTitle =
                                flow === "signIn"
                                    ? "Could not sign in, did you mean to sign up?"
                                    : "Could not sign up, did you mean to sign in?";
                        }
                        toast.error(toastTitle);
                        setSubmitting(false);
                    });
                }}
            >
                <input
                    className="auth-input-field"
                    type="email"
                    name="email"
                    placeholder="Email"
                    required
                />
                <input
                    className="auth-input-field"
                    type="password"
                    name="password"
                    placeholder="Password"
                    required
                />
                <button className="auth-button" type="submit" disabled={submitting}>
                    {flow === "signIn" ? "Sign in" : "Sign up"}
                </button>
            </form>

            <div className="text-center text-sm text-muted-foreground mt-4">
                {flow === "signIn" ? "Don't have an account? " : "Already registered? "}
                <button
                    type="button"
                    className="text-primary hover:underline font-medium"
                    onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
                >
                    {flow === "signIn" ? "Sign up instead" : "Sign in instead"}
                </button>
            </div>

            <div className="flex items-center justify-center my-6">
                <hr className="grow border-border" />
                <span className="mx-4 text-muted-foreground">or</span>
                <hr className="grow border-border" />
            </div>

            <button
                className="auth-button"
                onClick={() => void signIn("anonymous")}
            >
                Continue as Guest
            </button>
        </div>
    );
}
