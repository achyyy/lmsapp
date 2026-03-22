/**
 * Seed file — creates sample subjects, sections, and videos for the LMS.
 * Run with: npm run seed
 *
 * Uses real YouTube video IDs from popular free programming tutorials.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean up existing data
  await prisma.videoProgress.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.video.deleteMany();
  await prisma.section.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  // Create subjects
  const javaSubject = await prisma.subject.create({
    data: {
      title: 'Java Programming',
      slug: 'java-programming',
      description: 'Learn Java from the basics to object-oriented programming concepts.',
      thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&q=80',
      isPublished: true,
      sections: {
        create: [
          {
            title: 'Getting Started',
            orderIndex: 1,
            videos: {
              create: [
                {
                  title: 'Introduction to Java',
                  description: 'What is Java and why use it?',
                  youtubeUrl: 'https://www.youtube.com/watch?v=eIrMbAQSU34',
                  orderIndex: 1,
                  durationSeconds: 723,
                },
                {
                  title: 'Setting Up Java Development Environment',
                  description: 'Install JDK and set up your first project.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=QuvS_VLbGko',
                  orderIndex: 2,
                  durationSeconds: 648,
                },
                {
                  title: 'Your First Java Program',
                  description: 'Write and run Hello World in Java.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=RRubcjpTkks',
                  orderIndex: 3,
                  durationSeconds: 540,
                },
              ],
            },
          },
          {
            title: 'Java Basics',
            orderIndex: 2,
            videos: {
              create: [
                {
                  title: 'Variables and Data Types',
                  description: 'Primitives, strings, and type casting.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=Kbvt5UsgSBw',
                  orderIndex: 1,
                  durationSeconds: 810,
                },
                {
                  title: 'Operators and Expressions',
                  description: 'Arithmetic, relational, and logical operators.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=c7tTv1YBDSo',
                  orderIndex: 2,
                  durationSeconds: 690,
                },
                {
                  title: 'Control Flow — if, else, switch',
                  description: 'Making decisions in Java code.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=LEMsk3SiB5A',
                  orderIndex: 3,
                  durationSeconds: 762,
                },
              ],
            },
          },
          {
            title: 'Object-Oriented Programming',
            orderIndex: 3,
            videos: {
              create: [
                {
                  title: 'Classes and Objects',
                  description: 'Understanding OOP fundamentals in Java.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=IUqKuGNasdM',
                  orderIndex: 1,
                  durationSeconds: 900,
                },
                {
                  title: 'Inheritance',
                  description: 'Extending classes and the super keyword.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=iWTdQ0566zI',
                  orderIndex: 2,
                  durationSeconds: 840,
                },
                {
                  title: 'Interfaces and Abstract Classes',
                  description: 'Polymorphism in Java.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=HvPlEJ3LHgE',
                  orderIndex: 3,
                  durationSeconds: 780,
                },
              ],
            },
          },
        ],
      },
    },
  });

  const pythonSubject = await prisma.subject.create({
    data: {
      title: 'Python for Beginners',
      slug: 'python-for-beginners',
      description: 'Start programming with Python — one of the most beginner-friendly languages.',
      thumbnail: 'https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=400&q=80',
      isPublished: true,
      sections: {
        create: [
          {
            title: 'Python Fundamentals',
            orderIndex: 1,
            videos: {
              create: [
                {
                  title: 'Introduction to Python',
                  description: 'What is Python and why is it so popular?',
                  youtubeUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
                  orderIndex: 1,
                  durationSeconds: 960,
                },
                {
                  title: 'Variables and Data Types in Python',
                  description: 'Numbers, strings, lists, and dictionaries.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=khKv-8q7YmY',
                  orderIndex: 2,
                  durationSeconds: 720,
                },
                {
                  title: 'Functions in Python',
                  description: 'Defining and calling functions.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=9Os0o3wzS_I',
                  orderIndex: 3,
                  durationSeconds: 810,
                },
              ],
            },
          },
          {
            title: 'Python Intermediate',
            orderIndex: 2,
            videos: {
              create: [
                {
                  title: 'Object-Oriented Python',
                  description: 'Classes, objects, and inheritance in Python.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=JeznW_7DlB0',
                  orderIndex: 1,
                  durationSeconds: 900,
                },
                {
                  title: 'Python File I/O',
                  description: 'Reading and writing files in Python.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=Uh2ebFW8OYM',
                  orderIndex: 2,
                  durationSeconds: 630,
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.subject.create({
    data: {
      title: 'Web Development with HTML & CSS',
      slug: 'html-css-basics',
      description: 'Build your first websites using HTML structure and CSS styling.',
      thumbnail: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=400&q=80',
      isPublished: true,
      sections: {
        create: [
          {
            title: 'HTML Basics',
            orderIndex: 1,
            videos: {
              create: [
                {
                  title: 'HTML Introduction',
                  description: 'Structure of an HTML document.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=qz0aGYrrlhU',
                  orderIndex: 1,
                  durationSeconds: 723,
                },
                {
                  title: 'HTML Elements and Attributes',
                  description: 'Tags, attributes, and semantic HTML.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=FQdaUv95mR8',
                  orderIndex: 2,
                  durationSeconds: 660,
                },
              ],
            },
          },
          {
            title: 'CSS Fundamentals',
            orderIndex: 2,
            videos: {
              create: [
                {
                  title: 'Introduction to CSS',
                  description: 'Selectors, properties, and values.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=OXGznpKZ_sA',
                  orderIndex: 1,
                  durationSeconds: 810,
                },
                {
                  title: 'CSS Flexbox',
                  description: 'Build modern layouts with flexbox.',
                  youtubeUrl: 'https://www.youtube.com/watch?v=fYq5PXgSsbE',
                  orderIndex: 2,
                  durationSeconds: 780,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`✅ Created subjects: Java (${javaSubject.id}), Python (${pythonSubject.id}), HTML/CSS`);
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
