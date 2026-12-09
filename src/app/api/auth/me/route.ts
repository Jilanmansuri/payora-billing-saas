import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const user = await User.findById(session.userId)
      .select('_id fullName email companyName role lastLoginAt createdAt')
      .lean();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Account no longer exists' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load profile';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
