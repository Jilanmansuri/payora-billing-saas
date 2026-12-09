import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { loginSchema } from '@/lib/validations';
import { setSessionCookie } from '@/lib/auth';
import { logActivity } from '@/services/activity.service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Please enter valid credentials',
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const email = parsed.data.email.toLowerCase().trim();
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      companyName: user.companyName,
      role: user.role,
    });

    await logActivity({
      type: 'user_logged_in',
      title: 'Workspace Sign-In',
      description: `${user.fullName} signed in to Billora.`,
    });

    return NextResponse.json({
      success: true,
      message: 'Signed in successfully',
      data: {
        _id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        companyName: user.companyName,
        role: user.role,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Sign in failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
