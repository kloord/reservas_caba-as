import "./globals.css";

export const metadata = {
  title: "Sindicato - Cabañas",
  description: "Administración de Reservas de Cabañas",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        {/* CDN Oficial de Bootstrap 5 */}
        <link 
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" 
          rel="stylesheet" 
          integrity="sha384-T3c6CoIi6uLrA9TneNEoa7RxnatzjcDSCmG1MXxSR1GAsXEV/Dwwykc2MPK8M2HN" 
          crossOrigin="anonymous" 
        />
      </head>
      <body className="bg-light">
        {children}
      </body>
    </html>
  );
}