import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { setSessionCookie } from '@/lib/auth';

const DEMO_EMAIL = 'demo@billora.io';

export async function POST() {
  try {
    await connectToDatabase();

    let user = await User.findOne({ email: DEMO_EMAIL });

    if (!user) {
      const passwordHash = await bcrypt.hash('Demo@1234', 10);
      user = await User.create({
        fullName: 'Alex Morgan',
        email: DEMO_EMAIL,
        passwordHash,
        companyName: 'Billora Cloud Inc.',
        role: 'admin',
        lastLoginAt: new Date(),
      });
    } else {
      user.lastLoginAt = new Date();
      await user.save();
    }

    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      companyName: user.companyName,
      role: user.role,
    });

    return NextResponse.json({
      success: true,
      message: 'Signed in to Demo Admin workspace',
      data: {
        _id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        companyName: user.companyName,
        role: user.role,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Demo login failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
