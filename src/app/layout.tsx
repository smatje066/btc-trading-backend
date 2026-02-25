export const metadata = {
  title: 'BTC Trading Analysis API',
  description: 'Bitcoin Technical Analysis Backend',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
