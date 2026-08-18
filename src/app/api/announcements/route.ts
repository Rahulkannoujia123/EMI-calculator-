import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Announcement } from '@/models/Announcement';
import { getAdminSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get('active') === 'true';

    const query: Record<string, unknown> = {};
    if (activeOnly) {
      query.active = true;
    }

    const announcements = await Announcement.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      success: true,
      data: announcements.map((a) => ({ ...a, _id: a._id.toString() })),
    });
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
    const { title, description, image, priority, active } = body;

    if (!title || !description) {
      return NextResponse.json({ success: false, error: 'Title and description are required.' }, { status: 400 });
    }

    const announcement = await Announcement.create({
      title,
      description,
      image: image || '',
      priority: priority || 'Normal',
      active: active !== undefined ? active : true,
    });

    return NextResponse.json({ success: true, data: announcement }, { status: 201 });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
