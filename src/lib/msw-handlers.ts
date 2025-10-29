import { http, HttpResponse, delay } from 'msw';
import { db, Job, Candidate } from './db';

const API_BASE = '/api';

// Helper to simulate latency and errors
async function simulateNetworkDelay() {
  const latency = Math.random() * 1000 + 200; // 200-1200ms
  await delay(latency);
  
  // 5-10% error rate on writes
  if (Math.random() < 0.075) {
    return HttpResponse.json(
      { error: 'Simulated network error' },
      { status: 500 }
    );
  }
  
  return null;
}

export const handlers = [
  // Jobs endpoints
  http.get(`${API_BASE}/jobs`, async ({ request }) => {
    await simulateNetworkDelay();
    
    const url = new URL(request.url);
    const search = url.searchParams.get('search') || '';
    const status = url.searchParams.get('status') || '';
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
    const sort = url.searchParams.get('sort') || 'order';

    let jobs = await db.jobs.toArray();

    // Filter
    if (search) {
      jobs = jobs.filter(job => 
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
      );
    }
    if (status) {
      jobs = jobs.filter(job => job.status === status);
    }

    // Sort
    if (sort === 'order') {
      jobs.sort((a, b) => a.order - b.order);
    } else if (sort === 'title') {
      jobs.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === 'createdAt') {
      jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // Paginate
    const start = (page - 1) * pageSize;
    const paginatedJobs = jobs.slice(start, start + pageSize);

    return HttpResponse.json({
      data: paginatedJobs,
      total: jobs.length,
      page,
      pageSize,
    });
  }),

  http.get(`${API_BASE}/jobs/:id`, async ({ params }) => {
    await simulateNetworkDelay();
    const job = await db.jobs.get(params.id as string);
    if (!job) {
      return HttpResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    return HttpResponse.json(job);
  }),

  http.post(`${API_BASE}/jobs`, async ({ request }) => {
    const error = await simulateNetworkDelay();
    if (error) return error;

    const data = await request.json() as Partial<Job>;
    
    // Validation
    if (!data.title) {
      return HttpResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // Check unique slug
    const existingJob = await db.jobs.where('slug').equals(data.slug!).first();
    if (existingJob) {
      return HttpResponse.json({ error: 'Slug already exists' }, { status: 400 });
    }

    const newJob: Job = {
      id: crypto.randomUUID(),
      title: data.title,
      slug: data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: data.description || '',
      status: data.status || 'active',
      tags: data.tags || [],
      order: data.order || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.jobs.add(newJob);
    return HttpResponse.json(newJob, { status: 201 });
  }),

  http.patch(`${API_BASE}/jobs/:id`, async ({ params, request }) => {
    const error = await simulateNetworkDelay();
    if (error) return error;

    const id = params.id as string;
    const data = await request.json() as Partial<Job>;
    
    const job = await db.jobs.get(id);
    if (!job) {
      return HttpResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const updatedJob = {
      ...job,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    await db.jobs.update(id, updatedJob);
    return HttpResponse.json(updatedJob);
  }),

  http.patch(`${API_BASE}/jobs/:id/reorder`, async ({ params, request }) => {
    const error = await simulateNetworkDelay();
    if (error) return error;

    const id = params.id as string;
    const { fromOrder, toOrder } = await request.json() as { fromOrder: number; toOrder: number };
    
    const job = await db.jobs.get(id);
    if (!job) {
      return HttpResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Update order for affected jobs
    const jobs = await db.jobs.toArray();
    const updates: Array<{ id: string; order: number }> = [];

    if (fromOrder < toOrder) {
      jobs.forEach(j => {
        if (j.id === id) {
          updates.push({ id: j.id, order: toOrder });
        } else if (j.order > fromOrder && j.order <= toOrder) {
          updates.push({ id: j.id, order: j.order - 1 });
        }
      });
    } else {
      jobs.forEach(j => {
        if (j.id === id) {
          updates.push({ id: j.id, order: toOrder });
        } else if (j.order >= toOrder && j.order < fromOrder) {
          updates.push({ id: j.id, order: j.order + 1 });
        }
      });
    }

    await Promise.all(updates.map(u => db.jobs.update(u.id, { order: u.order })));

    return HttpResponse.json({ success: true });
  }),

  // Candidates endpoints
  http.get(`${API_BASE}/candidates`, async ({ request }) => {
    await simulateNetworkDelay();
    
    const url = new URL(request.url);
    const search = url.searchParams.get('search') || '';
    const stage = url.searchParams.get('stage') || '';
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '50');

    let candidates = await db.candidates.toArray();

    // Filter
    if (search) {
      candidates = candidates.filter(c => 
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (stage) {
      candidates = candidates.filter(c => c.stage === stage);
    }

    // Paginate
    const start = (page - 1) * pageSize;
    const paginatedCandidates = candidates.slice(start, start + pageSize);

    return HttpResponse.json({
      data: paginatedCandidates,
      total: candidates.length,
      page,
      pageSize,
    });
  }),

  http.get(`${API_BASE}/candidates/:id`, async ({ params }) => {
    await simulateNetworkDelay();
    const candidate = await db.candidates.get(params.id as string);
    if (!candidate) {
      return HttpResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }
    return HttpResponse.json(candidate);
  }),

  http.get(`${API_BASE}/candidates/:id/timeline`, async ({ params }) => {
    await simulateNetworkDelay();
    const events = await db.timelineEvents
      .where('candidateId')
      .equals(params.id as string)
      .toArray();
    return HttpResponse.json(events.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ));
  }),

  http.patch(`${API_BASE}/candidates/:id`, async ({ params, request }) => {
    const error = await simulateNetworkDelay();
    if (error) return error;

    const id = params.id as string;
    const data = await request.json() as Partial<Candidate>;
    
    const candidate = await db.candidates.get(id);
    if (!candidate) {
      return HttpResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    // If stage changed, create timeline event
    if (data.stage && data.stage !== candidate.stage) {
      await db.timelineEvents.add({
        id: crypto.randomUUID(),
        candidateId: id,
        type: 'stage_change',
        fromStage: candidate.stage,
        toStage: data.stage,
        timestamp: new Date().toISOString(),
      });
    }

    const updatedCandidate = {
      ...candidate,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    await db.candidates.update(id, updatedCandidate);
    return HttpResponse.json(updatedCandidate);
  }),

  // Assessments endpoints
  http.get(`${API_BASE}/assessments/:jobId`, async ({ params }) => {
    await simulateNetworkDelay();
    const assessment = await db.assessments
      .where('jobId')
      .equals(params.jobId as string)
      .first();
    return HttpResponse.json(assessment || null);
  }),

  http.put(`${API_BASE}/assessments/:jobId`, async ({ params, request }) => {
    const error = await simulateNetworkDelay();
    if (error) return error;

    const jobId = params.jobId as string;
    const data = await request.json() as any;
    
    const existing = await db.assessments.where('jobId').equals(jobId).first();
    
    if (existing) {
      await db.assessments.update(existing.id, {
        ...data,
        updatedAt: new Date().toISOString(),
      });
      return HttpResponse.json({ ...existing, ...data });
    } else {
      const newAssessment = {
        id: crypto.randomUUID(),
        jobId,
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await db.assessments.add(newAssessment);
      return HttpResponse.json(newAssessment, { status: 201 });
    }
  }),

  http.post(`${API_BASE}/assessments/:jobId/submit`, async ({ params, request }) => {
    const error = await simulateNetworkDelay();
    if (error) return error;

    const data = await request.json() as any;
    
    const response = {
      id: crypto.randomUUID(),
      assessmentId: data.assessmentId,
      candidateId: data.candidateId,
      answers: data.answers,
      submittedAt: new Date().toISOString(),
    };

    await db.assessmentResponses.add(response);
    return HttpResponse.json(response, { status: 201 });
  }),
];
