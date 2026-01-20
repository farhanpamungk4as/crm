export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto py-6 border-t theme-border theme-bg-primary">
      <div className="px-8">
        <div className="flex items-center justify-center">
          <p className="text-md theme-text-secondary">
            Copyright &copy; {currentYear} Unirama Duta Niaga. All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
