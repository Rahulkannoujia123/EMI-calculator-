import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { CommitteeMember } from '@/models/CommitteeMember';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  try {
    await connectToDatabase();
    const members = await CommitteeMember.find().sort({ displayOrder: 1, createdAt: -1 }).lean();
    return NextResponse.json({
      success: true,
      data: members.map((m) => ({ ...m, _id: m._id.toString() })),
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

    const { name, designation, photo, bio, phone, email, socialLinks, displayOrder } = body;

    if (!name || !designation || !photo) {
      return NextResponse.json({ success: false, error: 'Name, designation, and photo are required.' }, { status: 400 });
    }

    const member = await CommitteeMember.create({
      name,
      designation,
      photo,
      bio: bio || '',
      phone: phone || '',
      email: email || '',
      socialLinks: socialLinks || {},
      displayOrder: displayOrder ?? 0,
    });

    return NextResponse.json({ success: true, data: member }, { status: 201 });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
