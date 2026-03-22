import { Request, Response } from 'express';
import * as videoService from './video.service';

export async function getVideo(req: Request, res: Response): Promise<void> {
  const videoId = parseInt(req.params.videoId, 10);
  const userId = req.user!.userId;
  const video = await videoService.getVideo(videoId, userId);
  res.status(200).json({ status: 'ok', data: video });
}
