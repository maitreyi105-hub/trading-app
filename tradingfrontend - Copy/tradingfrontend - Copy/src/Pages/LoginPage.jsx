import React from "react";
import { SignIn } from "@clerk/clerk-react";
import "./Loginpage.css";

export default function LoginPage() {
  return (
    <div className="login-container">

      <div className="login-box">
        <SignIn
          appearance={{
            elements: {
              formButtonPrimary: {
                backgroundColor: "#387478",
                borderRadius: "8px",
                fontSize: "18px",
              },
              card: {
                boxShadow: "none",
                border: "1px solid #e3e3e3",
                borderRadius: "12px",
              },
            },
          }}
          path="/login"
          routing="path"
          signUpUrl="/login"
          forceRedirectUrl="/main"

        />
      </div>
    </div>
  );
}
