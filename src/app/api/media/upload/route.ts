import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Media } from '@/models/Media';
import { Event } from '@/models/Event';
import { uploadToCloudinary } from '@/lib/cloudinary';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const formData = await req.formData();

    const eventId = formData.get('eventId') as string;
    const uploaderName = (formData.get('uploaderName') as string) || 'Anonymous Devotee';
    const uploaderPhone = (formData.get('uploaderPhone') as string) || '';
    const caption = (formData.get('caption') as string) || '';

    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ success: false, error: 'Please select a valid Program / Event.' }, { status: 400 });
    }

    const eventExists = await Event.findById(eventId);
    if (!eventExists) {
      return NextResponse.json({ success: false, error: 'Selected event not found.' }, { status: 404 });
    }

    const files = formData.getAll('files') as File[];
    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: 'No media files provided for upload.' }, { status: 400 });
    }

    // Security & Limits Validation: max 10 files per request
    if (files.length > 10) {
      return NextResponse.json({ success: false, error: 'Maximum 10 files can be uploaded at a time.' }, { status: 400 });
    }

    const uploadedMediaItems = [];

    for (const file of files) {
      // Validate file size limit (50MB)
      if (file.size > 50 * 1024 * 1024) {
        return NextResponse.json({ success: false, error: `File ${file.name} exceeds maximum 50MB limit.` }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const isVideo = file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|mov|avi|mkv)$/i);
      const resourceType = isVideo ? 'video' : 'image';

      const uploadResult = await uploadToCloudinary(buffer, file.name, resourceType);

      // NO APPROVAL WORKFLOW: Upload -> Cloudinary -> Database -> Immediately Public
      const mediaDoc = await Media.create({
        eventId: new mongoose.Types.ObjectId(eventId),
        type: uploadResult.type,
        url: uploadResult.url,
        publicId: uploadResult.publicId,
        thumbnail: uploadResult.thumbnailUrl || uploadResult.url,
        caption: caption,
        uploaderName: uploaderName,
        uploaderPhone: uploaderPhone,
      });

      uploadedMediaItems.push({
        _id: mediaDoc._id.toString(),
        eventId: mediaDoc.eventId.toString(),
        type: mediaDoc.type,
        url: mediaDoc.url,
        thumbnail: mediaDoc.thumbnail,
        caption: mediaDoc.caption,
        uploaderName: mediaDoc.uploaderName,
        createdAt: mediaDoc.createdAt,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Your memories have been uploaded and published successfully ❤️',
      data: uploadedMediaItems,
      count: uploadedMediaItems.length,
      eventTitle: eventExists.title,
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error during media upload';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
