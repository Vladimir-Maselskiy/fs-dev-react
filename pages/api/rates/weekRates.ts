import { Rate } from '@/models/rateModel';
import { connectMongo } from '@/utils/mongo/connectMongo';
import type { NextApiRequest, NextApiResponse } from 'next';

/**

 */
export default async function weekRates(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    await connectMongo();
    const weekRates = await Rate.aggregate([
      { $sort: { createdAt: -1 } },
      { $match: { $expr: { $in: [
        { $dayOfWeek: { date: '$createdAt', timezone: 'Europe/Kyiv' } },
        [2, 3, 4, 5, 6],
      ] } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Europe/Kyiv' } },
        rate: { $first: '$$ROOT' },
      } },
      { $replaceRoot: { newRoot: '$rate' } },
      { $sort: { createdAt: -1 } },
      { $limit: 5 },
    ]);

    return res.status(200).json({ weekRates });
  } catch (error: any) {
    res.status(error.cause || 500).send({ error: error.message });
  }
}
