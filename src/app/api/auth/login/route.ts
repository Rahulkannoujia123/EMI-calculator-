import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Admin } from '@/models/Admin';
import { comparePassword, generateToken, setAdminCookie, removeAdminCookie, getAdminSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required.' }, { status: 400 });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Invalid credentials.' }, { status: 401 });
    }

    const isMatch = await comparePassword(password, admin.password);
    if (!isMatch) {
      return NextResponse.json({ success: false, error: 'Invalid credentials.' }, { status: 401 });
    }

    const payload = {
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    const token = generateToken(payload);
    await setAdminCookie(token);

    return NextResponse.json({
      success: true,
      data: payload,
      message: 'Login successful',
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await removeAdminCookie();
    return NextResponse.json({ success: true, message: 'Logged out successfully' });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }
    return NextResponse.json({ success: true, user: session });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
