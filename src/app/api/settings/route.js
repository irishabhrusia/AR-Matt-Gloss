import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Setting from '@/lib/models/Setting';
import { getSettings, saveSettings } from '@/lib/storage';

export const dynamic = 'force-dynamic';

function toPlain(val) {
  if (!val) return {};
  return typeof val.toObject === 'function' ? val.toObject() : val;
}

// GET /api/settings - Fetch all global site settings
export async function GET() {
  try {
    const db = await connectToDatabase();

    if (db) {
      let setting = await Setting.findOne().lean();
      if (!setting) {
        const initial = getSettings();
        setting = await Setting.create(initial);
      }
      return NextResponse.json({ success: true, source: 'mongodb', settings: setting });
    }

    const settings = getSettings();
    return NextResponse.json({ success: true, source: 'local', settings });
  } catch (err) {
    console.error('API GET /api/settings error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PUT /api/settings - Update global site settings
export async function PUT(request) {
  try {
    const body = await request.json();
    const db = await connectToDatabase();

    if (db) {
      let setting = await Setting.findOne();
      if (!setting) {
        setting = await Setting.create(body);
      } else {
        if (body.theme) setting.theme = { ...toPlain(setting.theme), ...body.theme };
        if (body.hero) setting.hero = { ...toPlain(setting.hero), ...body.hero };
        if (body.home) {
          setting.home = { ...toPlain(setting.home), ...body.home };
          setting.markModified('home');
        }
        if (body.servicesPage) {
          setting.servicesPage = { ...toPlain(setting.servicesPage), ...body.servicesPage };
          setting.markModified('servicesPage');
        }
        if (body.serviceDetails) {
          setting.serviceDetails = { ...toPlain(setting.serviceDetails), ...body.serviceDetails };
          setting.markModified('serviceDetails');
        }
        if (body.limewashPage) {
          setting.limewashPage = { ...toPlain(setting.limewashPage), ...body.limewashPage };
          setting.markModified('limewashPage');
        }
        if (body.portfolioPage) {
          setting.portfolioPage = { ...toPlain(setting.portfolioPage), ...body.portfolioPage };
          setting.markModified('portfolioPage');
        }
        if (body.contactPage) {
          setting.contactPage = { ...toPlain(setting.contactPage), ...body.contactPage };
          setting.markModified('contactPage');
        }
        if (body.testimonialsPage) {
          setting.testimonialsPage = { ...toPlain(setting.testimonialsPage), ...body.testimonialsPage };
          setting.markModified('testimonialsPage');
        }
        if (body.about) setting.about = { ...toPlain(setting.about), ...body.about };
        if (body.announcement) setting.announcement = { ...toPlain(setting.announcement), ...body.announcement };
        if (body.whatsapp) setting.whatsapp = { ...toPlain(setting.whatsapp), ...body.whatsapp };
        if (body.company) setting.company = { ...toPlain(setting.company), ...body.company };
        if (body.footer) setting.footer = { ...toPlain(setting.footer), ...body.footer };
        if (body.cloudinary) setting.cloudinary = { ...toPlain(setting.cloudinary), ...body.cloudinary };
        await setting.save();
      }
      return NextResponse.json({ success: true, source: 'mongodb', settings: setting });
    }

    // Fallback if no MONGODB_URI is configured
    const updated = saveSettings(body);
    return NextResponse.json({ success: true, source: 'local', settings: updated });
  } catch (err) {
    console.error('API PUT /api/settings error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
