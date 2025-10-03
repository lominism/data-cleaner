import DataCleaner from "@/components/data-cleaner";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Data Cleaner
          </h1>
          <p className="text-muted-foreground text-lg">
            Upload, map, and export your data with ease
          </p>
        </header>
        <DataCleaner />
        <footer className="mt-16 pt-8 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            © 2025. Data Cleaner is a product of Gilamesh.
          </p>
        </footer>
      </div>
    </main>
  );
}
