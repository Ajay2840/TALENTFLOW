import { Card } from '@/components/ui/card';
import { ClipboardList } from 'lucide-react';

export default function Assessments() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Assessments</h1>
        <p className="text-muted-foreground">Create and manage job assessments</p>
      </div>

      <Card className="p-12 text-center">
        <ClipboardList className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">Assessment Builder</h2>
        <p className="text-muted-foreground">
          Coming soon: Build custom assessments with multiple question types
        </p>
      </Card>
    </div>
  );
}
