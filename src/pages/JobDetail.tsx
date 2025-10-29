import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function JobDetail() {
  const { id } = useParams();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const res = await fetch(`/api/jobs/${id}`);
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card className="h-64 animate-pulse bg-muted" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">Job not found</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/jobs">
        <Button variant="outline" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Jobs
        </Button>
      </Link>

      <Card className="p-8">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{job.title}</h1>
              <p className="text-muted-foreground">/{job.slug}</p>
            </div>
            <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
              {job.status}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-2">
            {job.tags.map((tag: string) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>

          {job.description && (
            <div className="pt-4">
              <h2 className="mb-2 text-lg font-semibold">Description</h2>
              <p className="text-muted-foreground">{job.description}</p>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Button>View Candidates</Button>
            <Button variant="outline">Edit Job</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
