import { prisma } from '../../config/db';

export async function getVideoById(id: number) {
  const video = await prisma.video.findUnique({
    where: { id },
    include: {
      section: {
        select: {
          title: true,
          subjectId: true,
          subject: {
            select: { title: true, slug: true },
          },
        },
      },
    },
  });
  return video;
}
