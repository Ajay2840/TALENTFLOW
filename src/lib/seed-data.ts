import { faker } from '@faker-js/faker';
import { db, Job, Candidate, Assessment, CandidateStage, TimelineEvent } from './db';

const JOB_TITLES = [
  'Senior Software Engineer',
  'Product Manager',
  'UX Designer',
  'Data Scientist',
  'DevOps Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Marketing Manager',
  'Sales Executive',
  'Customer Success Manager',
  'Technical Writer',
  'QA Engineer',
  'Security Engineer',
  'Machine Learning Engineer',
  'Business Analyst',
  'Project Manager',
  'Scrum Master',
  'UI Designer',
  'Content Writer',
  'HR Manager',
  'Recruiter',
  'Account Manager',
  'Product Designer',
  'Engineering Manager',
];

const TAGS = [
  'Remote',
  'Full-time',
  'Part-time',
  'Contract',
  'Urgent',
  'Engineering',
  'Design',
  'Marketing',
  'Sales',
  'Leadership',
  'Entry-level',
  'Senior',
  'Tech Stack: React',
  'Tech Stack: Python',
  'Tech Stack: Java',
];

const STAGES: CandidateStage[] = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];

export async function seedDatabase() {
  const jobCount = await db.jobs.count();
  
  if (jobCount > 0) {
    console.log('Database already seeded');
    return;
  }

  console.log('Seeding database...');

  // Seed 25 jobs
  const jobs: Job[] = [];
  for (let i = 0; i < 25; i++) {
    const title = JOB_TITLES[i % JOB_TITLES.length] + (i >= JOB_TITLES.length ? ` (${Math.floor(i / JOB_TITLES.length) + 1})` : '');
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const isArchived = Math.random() < 0.3;
    
    jobs.push({
      id: faker.string.uuid(),
      title,
      slug,
      description: faker.lorem.paragraphs(2),
      status: isArchived ? 'archived' : 'active',
      tags: faker.helpers.arrayElements(TAGS, { min: 2, max: 5 }),
      order: i,
      createdAt: faker.date.past({ years: 1 }).toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  await db.jobs.bulkAdd(jobs);

  // Seed 1000 candidates
  const candidates: Candidate[] = [];
  const timelineEvents: TimelineEvent[] = [];
  
  for (let i = 0; i < 1000; i++) {
    const job = faker.helpers.arrayElement(jobs);
    const stage = faker.helpers.arrayElement(STAGES);
    const appliedAt = faker.date.past({ years: 1 });
    
    const candidate: Candidate = {
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      phone: faker.phone.number(),
      jobId: job.id,
      stage,
      appliedAt: appliedAt.toISOString(),
      updatedAt: new Date().toISOString(),
    };
    candidates.push(candidate);

    // Create initial timeline event
    timelineEvents.push({
      id: faker.string.uuid(),
      candidateId: candidate.id,
      type: 'stage_change',
      toStage: 'applied',
      timestamp: appliedAt.toISOString(),
    });

    // Maybe add more stage changes
    if (stage !== 'applied') {
      const stageIndex = STAGES.indexOf(stage);
      for (let j = 1; j <= stageIndex; j++) {
        timelineEvents.push({
          id: faker.string.uuid(),
          candidateId: candidate.id,
          type: 'stage_change',
          fromStage: STAGES[j - 1],
          toStage: STAGES[j],
          timestamp: faker.date.between({ from: appliedAt, to: new Date() }).toISOString(),
        });
      }
    }
  }
  await db.candidates.bulkAdd(candidates);
  await db.timelineEvents.bulkAdd(timelineEvents);

  // Seed 3 assessments with 10+ questions each
  const assessments: Assessment[] = [];
  for (let i = 0; i < 3; i++) {
    const job = jobs[i];
    assessments.push({
      id: faker.string.uuid(),
      jobId: job.id,
      title: `${job.title} Assessment`,
      sections: [
        {
          id: faker.string.uuid(),
          title: 'Background & Experience',
          description: 'Tell us about your professional background',
          questions: [
            {
              id: faker.string.uuid(),
              type: 'short-text',
              title: 'What is your current job title?',
              required: true,
            },
            {
              id: faker.string.uuid(),
              type: 'numeric',
              title: 'Years of experience in this field?',
              required: true,
              validation: { min: 0, max: 50 },
            },
            {
              id: faker.string.uuid(),
              type: 'long-text',
              title: 'Describe your most significant achievement',
              required: true,
              validation: { maxLength: 1000 },
            },
            {
              id: faker.string.uuid(),
              type: 'single-choice',
              title: 'Have you worked remotely before?',
              required: true,
              options: ['Yes', 'No'],
            },
          ],
        },
        {
          id: faker.string.uuid(),
          title: 'Technical Skills',
          description: 'Assess your technical competencies',
          questions: [
            {
              id: 'tech-conditional',
              type: 'single-choice',
              title: 'Are you proficient in React?',
              required: true,
              options: ['Yes', 'No'],
            },
            {
              id: faker.string.uuid(),
              type: 'multi-choice',
              title: 'Which of these frameworks have you used?',
              required: false,
              options: ['React', 'Vue', 'Angular', 'Svelte', 'Next.js'],
              conditionalOn: { questionId: 'tech-conditional', value: 'Yes' },
            },
            {
              id: faker.string.uuid(),
              type: 'numeric',
              title: 'Rate your proficiency (1-10)',
              required: true,
              validation: { min: 1, max: 10 },
            },
            {
              id: faker.string.uuid(),
              type: 'long-text',
              title: 'Describe a complex technical challenge you solved',
              required: true,
              validation: { maxLength: 2000 },
            },
          ],
        },
        {
          id: faker.string.uuid(),
          title: 'Additional Information',
          questions: [
            {
              id: faker.string.uuid(),
              type: 'file-upload',
              title: 'Upload your resume/CV',
              required: true,
            },
            {
              id: faker.string.uuid(),
              type: 'file-upload',
              title: 'Upload portfolio (optional)',
              required: false,
            },
            {
              id: faker.string.uuid(),
              type: 'long-text',
              title: 'Why do you want to work with us?',
              required: true,
              validation: { maxLength: 500 },
            },
          ],
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  await db.assessments.bulkAdd(assessments);

  console.log('Database seeded successfully!');
}
