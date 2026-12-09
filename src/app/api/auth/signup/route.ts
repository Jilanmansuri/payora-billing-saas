import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { signupSchema } from '@/lib/validations';
import { setSessionCookie } from '@/lib/auth';
import { logActivity } from '@/services/activity.service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid registration data',
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const user = await User.create({
      fullName: parsed.data.fullName.trim(),
      email,
      passwordHash,
      companyName: parsed.data.companyName?.trim() || '',
      role: 'admin',
      lastLoginAt: new Date(),
    });

    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      companyName: user.companyName,
      role: user.role,
    });

    await logActivity({
      type: 'user_registered',
      title: 'Workspace Account Created',
      description: `${user.fullName} (${user.email}) registered a new Billora workspace account.`,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully',
        data: {
          _id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          companyName: user.companyName,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Signup failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
