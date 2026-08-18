import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Media } from '@/models/Media';
import mongoose from 'mongoose';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);

    const eventId = searchParams.get('eventId');
    const type = searchParams.get('type');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : 0;

    const query: Record<string, unknown> = {};

    if (eventId && eventId !== 'all' && mongoose.Types.ObjectId.isValid(eventId)) {
      query.eventId = new mongoose.Types.ObjectId(eventId);
    }

    if (type && type !== 'all') {
      query.type = type;
    }

    if (search) {
      query.$or = [
        { caption: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { uploaderName: { $regex: search, $options: 'i' } },
      ];
    }

    let mediaQuery = Media.find(query).populate('eventId', 'title slug date location').sort({ createdAt: -1 });
    if (limit > 0) {
      mediaQuery = mediaQuery.limit(limit);
    }

    const mediaList = await mediaQuery.lean();

    const formatted = mediaList.map((item) => {
      const eventInfo = item.eventId && typeof item.eventId === 'object' ? item.eventId : null;
      return {
        ...item,
        _id: item._id.toString(),
        eventId: eventInfo ? (eventInfo as unknown as { _id: mongoose.Types.ObjectId })._id.toString() : item.eventId?.toString(),
        eventTitle: eventInfo ? (eventInfo as unknown as { title: string }).title : 'General Society Event',
        eventSlug: eventInfo ? (eventInfo as unknown as { slug: string }).slug : '',
      };
    });

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
