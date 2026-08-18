import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Admin } from '@/models/Admin';
import { Event } from '@/models/Event';
import { Media } from '@/models/Media';
import { CommitteeMember } from '@/models/CommitteeMember';
import { Announcement } from '@/models/Announcement';
import { hashPassword } from '@/lib/auth';

export async function GET() {
  try {
    await connectToDatabase();

    // 1. Seed Admin
    await Admin.deleteMany({});
    const hashedPassword = await hashPassword('Admin@123456');
    await Admin.create({
      name: 'Shreenath Admin',
      email: 'admin@shreenathbhakti.org',
      password: hashedPassword,
      role: 'superadmin',
    });

    // 2. Seed Events
    await Event.deleteMany({});
    const eventsData = [
      {
        title: 'Janmashtami Grand Mahotsav 2026',
        slug: 'janmashtami-grand-mahotsav-2026',
        description: 'Celebrate the divine birth of Lord Krishna with midnight Aarti, Bhajan Sandhya, Chappan Bhog, and Jhulan Yatra.',
        category: 'Janmashtami',
        date: '2026-08-25',
        startTime: '18:00',
        endTime: '00:30',
        location: 'Main Society Temple Hall & Courtyard',
        coverImage: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=1200&q=80',
      },
      {
        title: 'Grand Navratri Garba & Dandiya Raas',
        slug: 'grand-navratri-garba-and-dandiya-raas',
        description: 'Nine night celebrations with authentic traditional Garba, live orchestra band, Mahagauri Pujan, and daily prizes.',
        category: 'Navratri',
        date: '2026-10-12',
        startTime: '19:30',
        endTime: '23:30',
        location: 'Society Festival Grounds',
        coverImage: 'https://images.unsplash.com/photo-1604999565976-8913ad2ddb7c?auto=format&fit=crop&w=1200&q=80',
      },
      {
        title: 'Monthly Divine Bhajan Sandhya & Kirtan',
        slug: 'monthly-divine-bhajan-sandhya-and-kirtan',
        description: 'Immerse yourself in devotional melodies and Krishna Kirtan sung by renowned devotional artists followed by Mahaprasad.',
        category: 'Bhajan Sandhya',
        date: '2026-03-15',
        startTime: '17:00',
        endTime: '20:30',
        location: 'Shreenath Auditorium',
        coverImage: 'https://images.unsplash.com/photo-1545232979-fbf59632118a?auto=format&fit=crop&w=1200&q=80',
      },
      {
        title: 'Shrimad Bhagwat Katha Saptah',
        slug: 'shrimad-bhagwat-katha-saptah',
        description: '7-day spiritual discourse and katha by revered Shastriji explaining the divine Lilas of Lord Shreenathji.',
        category: 'Satsang',
        date: '2026-04-10',
        startTime: '16:00',
        endTime: '19:30',
        location: 'Society Temple Prayer Hall',
        coverImage: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
      },
      {
        title: 'Annakut Utsav & Grand Mahaprasad',
        slug: 'annakut-utsav-and-grand-mahaprasad',
        description: 'Offering 108 traditional dishes to Lord Shreenathji followed by community Mahaprasad distribution for thousands.',
        category: 'Mahaprasad',
        date: '2026-11-02',
        startTime: '11:00',
        endTime: '16:00',
        location: 'Community Dining Complex',
        coverImage: 'https://images.unsplash.com/photo-1601058268499-e52658b8bb88?auto=format&fit=crop&w=1200&q=80',
      },
      {
        title: 'Annual Blood Donation & Free Health Camp',
        slug: 'annual-blood-donation-and-free-health-camp',
        description: 'Social service drive organized by youth members featuring free eye tests, cardiac checkups, and blood donation drive.',
        category: 'Social Service',
        date: '2026-05-01',
        startTime: '09:00',
        endTime: '15:00',
        location: 'Society Community Center',
        coverImage: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80',
      },
    ];

    const createdEvents = await Event.insertMany(eventsData);

    // 3. Seed Media (Photos & Videos)
    await Media.deleteMany({});
    const janmashtami = createdEvents[0]._id;
    const navratri = createdEvents[1]._id;
    const bhajan = createdEvents[2]._id;
    const katha = createdEvents[3]._id;

    const sampleMedia = [
      {
        eventId: janmashtami,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=1000&q=80',
        caption: 'Midnight Divine Aarti of Lord Krishna',
        uploaderName: 'Ramesh Patel',
      },
      {
        eventId: janmashtami,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1000&q=80',
        caption: 'Beautiful Jhulan decoration inside temple',
        uploaderName: 'Sunita Sharma',
      },
      {
        eventId: janmashtami,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1601058268499-e52658b8bb88?auto=format&fit=crop&w=1000&q=80',
        caption: 'Chappan Bhog offering created by society volunteers',
        uploaderName: 'Jitendra Shah',
      },
      {
        eventId: janmashtami,
        type: 'video',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80',
        caption: 'Gopalkala Dahi Handi celebration video highlights',
        uploaderName: 'Amit Trivedi',
      },
      {
        eventId: navratri,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1604999565976-8913ad2ddb7c?auto=format&fit=crop&w=1000&q=80',
        caption: 'Traditional Garba night with 500+ devotees',
        uploaderName: 'Pooja Mehta',
      },
      {
        eventId: navratri,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1545232979-fbf59632118a?auto=format&fit=crop&w=1000&q=80',
        caption: 'Mataji Idol decorations on Day 9',
        uploaderName: 'Kiran Joshi',
      },
      {
        eventId: navratri,
        type: 'video',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1604999565976-8913ad2ddb7c?auto=format&fit=crop&w=600&q=80',
        caption: 'Energy performance during Raas Garba final night',
        uploaderName: 'Hardik Vora',
      },
      {
        eventId: bhajan,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1000&q=80',
        caption: 'Devotional Kirtan by youth mandali',
        uploaderName: 'Bhavna Ben',
      },
      {
        eventId: bhajan,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80',
        caption: 'Packed auditorium during divine Kirtan',
        uploaderName: 'Mahesh Contractor',
      },
      {
        eventId: katha,
        type: 'photo',
        url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1000&q=80',
        caption: 'Shastriji enlightening devotees during Satsang',
        uploaderName: 'Nilesh Gandhi',
      },
      {
        eventId: katha,
        type: 'video',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80',
        caption: 'Key extract from Shastriji lecture on Krishna Bhakti',
        uploaderName: 'Sanjay Parikh',
      },
    ];

    await Media.insertMany(sampleMedia);

    // 4. Seed Committee Members
    await CommitteeMember.deleteMany({});
    const committeeData = [
      {
        name: 'Shri Kantilal S. Parikh',
        designation: 'Chairman',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        bio: 'Serving the society for over 25 years with devotion to Lord Shreenathji and community welfare.',
        phone: '+91 98250 12345',
        email: 'chairman@shreenathbhakti.org',
        displayOrder: 1,
      },
      {
        name: 'Shri Jayeshbhai Mehta',
        designation: 'Vice Chairman',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
        bio: 'Leading cultural activities and youth involvement initiatives for 15+ years.',
        phone: '+91 98250 23456',
        email: 'vicechairman@shreenathbhakti.org',
        displayOrder: 2,
      },
      {
        name: 'Shri Nitinbhai Shah',
        designation: 'Secretary',
        photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
        bio: 'Managing society operations, event schedules, and administrative management with efficiency.',
        phone: '+91 98250 34567',
        email: 'secretary@shreenathbhakti.org',
        displayOrder: 3,
      },
      {
        name: 'Smt. Minakshiben Trivedi',
        designation: 'Joint Secretary',
        photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
        bio: 'Coordinating women’s satsang mandali and charitable social service campaigns.',
        phone: '+91 98250 45678',
        email: 'jointsecretary@shreenathbhakti.org',
        displayOrder: 4,
      },
      {
        name: 'Shri Arvindbhai Patel',
        designation: 'Treasurer',
        photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
        bio: 'Chartered accountant with 20 years experience maintaining transparent society accounts.',
        phone: '+91 98250 56789',
        email: 'treasurer@shreenathbhakti.org',
        displayOrder: 5,
      },
      {
        name: 'Shri Rajeshbhai Contractor',
        designation: 'Committee Member',
        photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
        bio: 'In charge of venue setup, decoration management, and logistics for large festivals.',
        phone: '+91 98250 67890',
        displayOrder: 6,
      },
    ];

    await CommitteeMember.insertMany(committeeData);

    // 5. Seed Announcements
    await Announcement.deleteMany({});
    const announcementsData = [
      {
        title: 'Registration Open for Janmashtami Cultural Performances',
        description: 'Children and youth interested in participating in Krishna Leela drama and group dances can register at the society office by Aug 15.',
        priority: 'Important',
        active: true,
      },
      {
        title: 'Monthly Satsang & Mahaprasad Sponsoring',
        description: 'Devotees wishing to sponsor upcoming monthly Bhajan Sandhya Mahaprasad are requested to contact Shri Arvindbhai Patel.',
        priority: 'Normal',
        active: true,
      },
      {
        title: 'Urgent Notice: Temple Maintenance Schedule',
        description: 'The main prayer hall will remain closed for whitewashing and lighting upgrade on Monday morning between 8:00 AM to 12:00 PM.',
        priority: 'Urgent',
        active: true,
      },
    ];

    await Announcement.insertMany(announcementsData);

    return NextResponse.json({
      success: true,
      message: 'Database successfully seeded with realistic devotional sample data!',
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Database seeding error';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
