import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Library } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex h-[calc(100vh-10rem)] items-center justify-center">
      <Card className="w-full max-w-md text-center shadow-lg">
        <CardHeader>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Library className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="font-headline text-3xl pt-4">
            Welcome to Literary Lens
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Your personal AI-powered reading companion.
          </p>
          <p className="mt-2 text-muted-foreground">
            Please select a book from the sidebar to start exploring or upload your own.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
