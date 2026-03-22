import { prisma } from '../../config/db';

export async function getPublishedSubjects(page: number, pageSize: number, q?: string) {
  const where = {
    isPublished: true,
    ...(q ? { title: { contains: q, mode: 'insensitive' as const } } : {}),
  };

  const [subjects, total] = await Promise.all([
    prisma.subject.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        thumbnail: true,
        _count: { select: { sections: true } },
      },
    }),
    prisma.subject.count({ where }),
  ]);

  return { subjects, total, page, pageSize };
}

export async function getSubjectById(id: number) {
  return prisma.subject.findFirst({
    where: { id, isPublished: true },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      thumbnail: true,
      createdAt: true,
      _count: { select: { sections: true } },
    },
  });
}

export async function getSubjectTree(subjectId: number) {
  return prisma.subject.findFirst({
    where: { id: subjectId, isPublished: true },
    select: {
      id: true,
      title: true,
      slug: true,
      sections: {
        orderBy: { orderIndex: 'asc' },
        select: {
          id: true,
          title: true,
          orderIndex: true,
          videos: {
            orderBy: { orderIndex: 'asc' },
            select: {
              id: true,
              title: true,
              orderIndex: true,
              durationSeconds: true,
              youtubeUrl: true,
            },
          },
        },
      },
    },
  });
}
