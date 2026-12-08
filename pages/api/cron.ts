import { Rate } from '@/models/rateModel';
import { getCurrentRate } from '@/utils/api/getCurrentRate';
import { connectMongo } from '@/utils/mongo/connectMongo';
import type { NextApiRequest, NextApiResponse } from 'next';

/**

 */
export default async function cron(req: NextApiRequest, res: NextApiResponse) {
  const date = new Date();
  const rateDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date);
  const day = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Kyiv', weekday: 'short',
  }).format(date);
  if (day === 'Sat' || day === 'Sun') {
    return res.status(200).send({ mes: 'rate does not updated' });
  }
  try {
    const euroRate = await getCurrentRate();
    if (euroRate && !isNaN(Number(euroRate))) {
      await connectMongo();
      await Rate.init();
      const existingRate = await Rate.findOne({ rateDate }) ?? await Rate.findOne({
        $expr: { $eq: [
            { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Europe/Kyiv' } },
            rateDate,
        ] },
      }).sort({ createdAt: -1 });
      const filter = existingRate ? { _id: existingRate._id } : { rateDate };
      try {
        await Rate.findOneAndUpdate(filter, { $set: { rateDate, euroRate } }, {
          upsert: true, sort: { createdAt: -1 },
        });
      } catch (error: any) {
        if (error.code !== 11000) throw error;
        await Rate.updateOne({ rateDate }, { $set: { euroRate } });
      }
      return res.status(200).json({ euroRate });
    }
    return res.status(200).send({ mes: 'rate does not updated' });
  } catch (error: any) {
    res.status(error.cause || 500).send({ error: error.message });
  }
}
