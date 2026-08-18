import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { ContactMessage } from '@/models/ContactMessage';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      success: true,
      data: messages.map((m) => ({ ...m, _id: m._id.toString() })),
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { name, email, phone, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ success: false, error: 'Please fill in all required fields.' }, { status: 400 });
    }

    const contactDoc = await ContactMessage.create({
      name,
      email,
      phone: phone || '',
      subject,
      message,
    });

    return NextResponse.json({
      success: true,
      message: 'Thank you for contacting Shreenath Bhakti Society. We will get back to you soon!',
      data: contactDoc,
    }, { status: 201 });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
