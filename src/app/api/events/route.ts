import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Event } from '@/models/Event';
import { Media } from '@/models/Media';
import { getAdminSession } from '@/lib/auth';

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : 0;

    const query: Record<string, unknown> = {};
    if (category && category !== 'All') {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    let eventsQuery = Event.find(query).sort({ date: -1 });
    if (limit > 0) {
      eventsQuery = eventsQuery.limit(limit);
    }

    const events = await eventsQuery.lean();

    // Attach media counts to each event
    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const photoCount = await Media.countDocuments({ eventId: event._id, type: 'photo' });
        const videoCount = await Media.countDocuments({ eventId: event._id, type: 'video' });
        return {
          ...event,
          _id: event._id.toString(),
          photoCount,
          videoCount,
        };
      })
    );

    return NextResponse.json({ success: true, data: eventsWithCounts });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const body = await req.json();

    const { title, description, category, date, startTime, endTime, location, coverImage } = body;

    if (!title || !description || !category || !date || !startTime || !coverImage) {
      return NextResponse.json({ success: false, error: 'Missing required event fields' }, { status: 400 });
    }

    let slug = generateSlug(title);
    const existing = await Event.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const event = await Event.create({
      title,
      slug,
      description,
      category,
      date,
      startTime,
      endTime: endTime || '',
      location: location || 'Shreenath Bhakti Temple Hall',
      coverImage,
    });

    return NextResponse.json({ success: true, data: event }, { status: 201 });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
