import "./globals.css";

export const metadata = {
  title: "Skin Disease Prediction",
  description: "A web app to predict skin diseases based on various factors.",
};

// src/app/layout.js
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gray-100 text-gray-900">
        {children}
      </body>
    </html>
  );
}
