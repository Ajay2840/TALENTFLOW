import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const STAGE_COLORS = {
  applied: 'bg-blue-500',
  screen: 'bg-yellow-500',
  tech: 'bg-purple-500',
  offer: 'bg-green-500',
  hired: 'bg-success',
  rejected: 'bg-destructive',
};

export default function CandidateDetail() {
  const { id } = useParams();

  const { data: candidate, isLoading: candidateLoading } = useQuery({
    queryKey: ['candidate', id],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${id}`);
      return res.json();
    },
  });

  const { data: timeline, isLoading: timelineLoading } = useQuery({
    queryKey: ['candidate-timeline', id],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${id}/timeline`);
      return res.json();
    },
  });

  if (candidateLoading) {
    return (
      <div className="space-y-4">
        <Card className="h-64 animate-pulse bg-muted" />
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">Candidate not found</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/candidates">
        <Button variant="outline" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Candidates
        </Button>
      </Link>

      <Card className="p-8">
        <div className="space-y-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">
                {candidate.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">{candidate.name}</h1>
                <p className="text-muted-foreground">{candidate.email}</p>
                {candidate.phone && (
                  <p className="text-sm text-muted-foreground">{candidate.phone}</p>
                )}
              </div>
            </div>
            <Badge className={STAGE_COLORS[candidate.stage]}>
              {candidate.stage}
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 font-semibold">Applied Date</h3>
              <p className="text-muted-foreground">
                {format(new Date(candidate.appliedAt), 'PPP')}
              </p>
            </div>
            <div>
              <h3 className="mb-2 font-semibold">Last Updated</h3>
              <p className="text-muted-foreground">
                {format(new Date(candidate.updatedAt), 'PPP')}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-8">
        <h2 className="mb-6 text-2xl font-bold">Timeline</h2>
        {timelineLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {timeline?.map((event: any) => (
              <div key={event.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                    <Clock className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="h-full w-px bg-border" />
                </div>
                <div className="flex-1 pb-8">
                  <div className="rounded-lg border bg-card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">
                          {event.type === 'stage_change' && (
                            <>
                              Stage changed from{' '}
                              <Badge variant="outline" className="mx-1">
                                {event.fromStage || 'N/A'}
                              </Badge>{' '}
                              to{' '}
                              <Badge className={STAGE_COLORS[event.toStage as keyof typeof STAGE_COLORS]}>
                                {event.toStage}
                              </Badge>
                            </>
                          )}
                          {event.type === 'note_added' && <>Note added</>}
                          {event.type === 'assessment_completed' && <>Assessment completed</>}
                        </p>
                        {event.note && (
                          <p className="mt-2 text-sm text-muted-foreground">{event.note}</p>
                        )}
                      </div>
                      <time className="text-sm text-muted-foreground">
                        {format(new Date(event.timestamp), 'PPp')}
                      </time>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
