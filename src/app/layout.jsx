import "@/app/globals.css";
import { AuthProvider } from "@/providers/AuthProvider";

export const metadata = {
  title: "Blarex Admin Portal",
  description: "Structured admin operations portal for projects, field teams, finance, and approvals."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
