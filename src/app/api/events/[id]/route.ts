import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Event } from '@/models/Event';
import { Media } from '@/models/Media';
import { getAdminSession } from '@/lib/auth';
import mongoose from 'mongoose';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    let event;
    if (mongoose.Types.ObjectId.isValid(id)) {
      event = await Event.findById(id).lean();
    }
    if (!event) {
      event = await Event.findOne({ slug: id }).lean();
    }

    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    const photoCount = await Media.countDocuments({ eventId: event._id, type: 'photo' });
    const videoCount = await Media.countDocuments({ eventId: event._id, type: 'video' });
    const photos = await Media.find({ eventId: event._id, type: 'photo' }).sort({ createdAt: -1 }).lean();
    const videos = await Media.find({ eventId: event._id, type: 'video' }).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      data: {
        ...event,
        _id: event._id.toString(),
        photoCount,
        videoCount,
        photos: photos.map((p) => ({ ...p, _id: p._id.toString(), eventId: p.eventId.toString() })),
        videos: videos.map((v) => ({ ...v, _id: v._id.toString(), eventId: v.eventId.toString() })),
      },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const { id } = await params;
    const body = await req.json();

    const event = await Event.findByIdAndUpdate(id, body, { new: true });
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: event });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const { id } = await params;

    const event = await Event.findByIdAndDelete(id);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    // Delete associated media records
    await Media.deleteMany({ eventId: id });

    return NextResponse.json({ success: true, message: 'Event and associated media deleted' });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
