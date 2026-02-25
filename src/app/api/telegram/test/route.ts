import { NextResponse } from 'next/server';
import { testNotification } from '@/lib/telegram';

export async function POST() {
  try {
    const sent = await testNotification();
    
    if (sent) {
      return NextResponse.json({ success: true, message: 'Test message sent' });
    } else {
      return NextResponse.json(
        { success: false, error: 'Telegram not configured' },
        { status: 400 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to send test' },
      { status: 500 }
    );
  }
}
