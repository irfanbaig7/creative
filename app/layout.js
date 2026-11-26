import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";

export const metadata = {
  title: "IRFAN — Beyond the Frame",
  description: "A scroll-driven portfolio of experimental image-making, motion and digital spaces by Irfan Baig.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
