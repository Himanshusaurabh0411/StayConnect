import { PrismaClient } from "@prisma/client";
import { DEMO_PROPERTIES, DEMO_ROOMMATES } from "../src/data/demo-data";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting StayConnect database seed...");

  // Clean existing data
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.serviceTicket.deleteMany();
  await prisma.submeterBill.deleteMany();
  await prisma.rentalAgreement.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.bed.deleteMany();
  await prisma.room.deleteMany();
  await prisma.propertyVisit.deleteMany();
  await prisma.property.deleteMany();
  await prisma.roommateProfile.deleteMany();
  await prisma.userProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  // 1. Organization
  const org = await prisma.organization.create({
    data: {
      name: "StayConnect Prime Hospitality Group",
      slug: "stayconnect-prime",
    },
  });

  // 2. Core Users
  const admin = await prisma.user.create({
    data: {
      phone: "+91 99999 00000",
      email: "admin@stayconnect.in",
      role: "admin",
      isPhoneVerified: true,
      isEmailVerified: true,
      profile: {
        create: {
          displayName: "System Administrator",
          occupation: "Platform Admin",
          city: "Bangalore",
        },
      },
    },
  });

  const host = await prisma.user.create({
    data: {
      phone: "+91 98450 12894",
      email: "rajesh.sharma@stayconnect.in",
      role: "owner",
      organizationId: org.id,
      isPhoneVerified: true,
      isEmailVerified: true,
      profile: {
        create: {
          displayName: "Rajesh Sharma",
          occupation: "Property Host",
          city: "Bhopal",
          bio: "Managing verified student PGs and co-living residences for over 8 years in Bhopal & Bangalore.",
        },
      },
    },
  });

  await prisma.user.create({
    data: {
      phone: "+91 93183 75856",
      role: "owner",
      organizationId: org.id,
      passwordHash: "$2b$12$PjasOEf0JeL8WxOzCe3kseJs3fzzAeeODigSWxFc2cj0cN52L3mXS",
      isPhoneVerified: true,
      profile: {
        create: {
          displayName: "Himanshu Saurabh",
          occupation: "host",
          city: "Delhi",
          workplaceName: org.name,
        },
      },
    },
  });

  const staff = await prisma.user.create({
    data: {
      phone: "+91 98450 99887",
      email: "suresh.staff@stayconnect.in",
      role: "staff",
      organizationId: org.id,
      isPhoneVerified: true,
      profile: {
        create: {
          displayName: "Suresh Kumar (Caretaker)",
          occupation: "Warden / Facilities Manager",
          city: "Bhopal",
        },
      },
    },
  });

  const guest1 = await prisma.user.create({
    data: {
      phone: "+91 98765 43210",
      email: "siddharth.deshmukh@gmail.com",
      role: "student",
      isPhoneVerified: true,
      profile: {
        create: {
          displayName: "Siddharth Deshmukh",
          occupation: "student",
          collegeName: "MANIT Bhopal",
          city: "Bhopal",
          bio: "3rd Year CSE @ MANIT Bhopal (from Nagpur). Early riser, prefers a quiet room.",
        },
      },
    },
  });

  const guest2 = await prisma.user.create({
    data: {
      phone: "+91 98110 54321",
      email: "devansh.verma@gmail.com",
      role: "professional",
      isPhoneVerified: true,
      profile: {
        create: {
          displayName: "Devansh Verma",
          occupation: "professional",
          collegeName: "HSR Sector 2, Bangalore",
          city: "Bangalore",
        },
      },
    },
  });

  console.log("✓ Created organizations and users");

  // 3. Properties & Rooms
  const createdProperties: any[] = [];

  for (const p of DEMO_PROPERTIES) {
    const property = await prisma.property.create({
      data: {
        id: p.id,
        organizationId: org.id,
        ownerId: host.id,
        name: p.name,
        slug: p.slug,
        type: p.type,
        description: p.description || `${p.name} located in prime ${p.locality}, ${p.city} offering zero-brokerage verified stays.`,
        addressLine1: `${p.locality}, Near Campus Gate`,
        locality: p.locality,
        city: p.city,
        state:
          p.city.toLowerCase() === "bhopal"
            ? "Madhya Pradesh"
            : p.city.toLowerCase() === "bangalore"
            ? "Karnataka"
            : p.city.toLowerCase() === "noida"
            ? "Uttar Pradesh"
            : p.city.toLowerCase() === "mumbai" || p.city.toLowerCase() === "pune"
            ? "Maharashtra"
            : p.city.toLowerCase() === "hyderabad"
            ? "Telangana"
            : p.city.toLowerCase() === "chennai"
            ? "Tamil Nadu"
            : "Delhi",
        pincode:
          p.city.toLowerCase() === "bhopal"
            ? "462003"
            : p.city.toLowerCase() === "bangalore"
            ? "560034"
            : p.city.toLowerCase() === "noida"
            ? "201301"
            : p.city.toLowerCase() === "mumbai"
            ? "400056"
            : "110007",
        latitude: p.latitude || 23.2599,
        longitude: p.longitude || 77.4126,
        monthlyRentMin: p.monthlyRentMin,
        monthlyRentMax: p.monthlyRentMax,
        securityDeposit: p.securityDeposit,
        genderPreference: p.genderPreference,
        furnishingStatus: p.furnishingStatus,
        isVerified: p.isVerified,
        verificationLevel: p.verificationLevel || 3,
        totalBeds: p.totalBeds,
        availableBeds: p.availableBeds,
        hasFood: p.hasFood,
        foodCostEstimate: p.foodCostEstimate || 0,
        electricityEstimate: p.electricityEstimate || 650,
        primaryImageUrl: p.primaryImageUrl,
        imagesJson: JSON.stringify(p.images || [p.primaryImageUrl]),
        amenitiesJson: JSON.stringify(p.amenities || ["Wi-Fi", "RO Water", "CCTV"]),
        specificationsJson: JSON.stringify(p.specifications || {}),
      },
    });

    // Create 3 demo rooms per property
    const room1 = await prisma.room.create({
      data: {
        propertyId: property.id,
        roomNumber: "201",
        roomType: "single",
        monthlyRent: p.monthlyRentMax,
        totalBeds: 1,
        availableBeds: 1,
      },
    });
    await prisma.bed.create({
      data: {
        roomId: room1.id,
        bedIdentifier: "Bed 201-A",
        monthlyRent: p.monthlyRentMax,
      },
    });

    const room2 = await prisma.room.create({
      data: {
        propertyId: property.id,
        roomNumber: "204",
        roomType: "double",
        monthlyRent: p.monthlyRentMin,
        totalBeds: 2,
        availableBeds: 1,
      },
    });
    const bed2A = await prisma.bed.create({
      data: {
        roomId: room2.id,
        bedIdentifier: "Bed 204-A",
        monthlyRent: p.monthlyRentMin,
        isOccupied: true,
        occupantId: guest1.id,
      },
    });
    await prisma.bed.create({
      data: {
        roomId: room2.id,
        bedIdentifier: "Bed 204-B",
        monthlyRent: p.monthlyRentMin,
        isOccupied: false,
      },
    });

    createdProperties.push({ property, room2, bed2A });
  }

  console.log(`✓ Created ${createdProperties.length} properties with rooms and beds`);

  // 4. Primary Active Booking (Code: SC-B7892) for Siddharth
  const primaryProp = createdProperties[0];
  const booking1 = await prisma.booking.create({
    data: {
      bookingCode: "SC-B7892",
      propertyId: primaryProp.property.id,
      roomId: primaryProp.room2.id,
      bedId: primaryProp.bed2A.id,
      tenantId: guest1.id,
      guestName: "Siddharth Deshmukh",
      guestPhone: "+91 98765 43210",
      tokenAmount: 999,
      securityDeposit: primaryProp.property.securityDeposit,
      monthlyRent: primaryProp.property.monthlyRentMin,
      status: "active_stay",
      paymentMethod: "upi",
      upiTxnId: "UPI-AXS-984920491823",
      moveInDate: new Date("2026-11-01"),
      moveOutDate: new Date("2027-05-31"),
      receiptUrl: "https://stayconnect.in/receipts/SC-B7892.pdf",
    },
  });

  // Second Booking (Code: SC-B4019) for Devansh
  const secondProp = createdProperties[1] || primaryProp;
  const booking2 = await prisma.booking.create({
    data: {
      bookingCode: "SC-B4019",
      propertyId: secondProp.property.id,
      tenantId: guest2.id,
      guestName: "Devansh Verma",
      guestPhone: "+91 98110 54321",
      tokenAmount: 999,
      securityDeposit: secondProp.property.securityDeposit,
      monthlyRent: secondProp.property.monthlyRentMin,
      status: "token_held",
      paymentMethod: "upi",
      upiTxnId: "UPI-HDFC-189402847291",
      moveInDate: new Date("2026-12-01"),
    },
  });

  console.log("✓ Created bookings with codes SC-B7892 and SC-B4019");

  // 5. Model Tenancy Rental Agreement for SC-B7892
  await prisma.rentalAgreement.create({
    data: {
      bookingId: booking1.id,
      propertyId: primaryProp.property.id,
      eStampSerial: "IN-DL29481940",
      monthlyRent: booking1.monthlyRent,
      securityDeposit: booking1.securityDeposit,
      lockInMonths: 3,
      noticePeriodDays: 30,
      tenantSignedAt: new Date("2026-10-30T10:15:00Z"),
      ownerSignedAt: new Date("2026-10-30T14:30:00Z"),
      tenantSignatureSvg: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjwvc3ZnPg==",
      ownerSignatureSvg: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjwvc3ZnPg==",
      status: "executed",
      pdfUrl: "https://stayconnect.in/agreements/IN-DL29481940.pdf",
    },
  });

  // 6. Guest Service Requests / Maintenance Tickets
  await prisma.serviceTicket.create({
    data: {
      propertyId: primaryProp.property.id,
      bookingId: booking1.id,
      roomId: primaryProp.room2.id,
      tenantId: guest1.id,
      assignedStaffId: staff.id,
      category: "wifi",
      title: "Wi-Fi router drops connectivity in Room 204",
      description: "Speed test shows 2 Mbps intermittently during evening peak hours. Need 5 GHz band access.",
      priority: "high",
      status: "in_progress",
    },
  });

  await prisma.serviceTicket.create({
    data: {
      propertyId: primaryProp.property.id,
      bookingId: booking1.id,
      roomId: primaryProp.room2.id,
      tenantId: guest1.id,
      category: "plumbing",
      title: "Geyser hot water flow is slow in morning",
      description: "Takes 25 minutes for geyser water to warm up on second floor.",
      priority: "medium",
      status: "pending",
    },
  });

  await prisma.serviceTicket.create({
    data: {
      propertyId: primaryProp.property.id,
      bookingId: booking1.id,
      roomId: primaryProp.room2.id,
      tenantId: guest1.id,
      assignedStaffId: staff.id,
      category: "cleaning",
      title: "Bi-weekly balcony and bathroom deep cleaning",
      description: "Room cleaned and sanitized by housekeeping staff.",
      priority: "low",
      status: "resolved",
      resolvedAt: new Date(),
    },
  });

  console.log("✓ Created 3 service tickets with workflow statuses");

  // 7. Submeter Billing ERP Record
  await prisma.submeterBill.create({
    data: {
      propertyId: primaryProp.property.id,
      bookingId: booking1.id,
      roomId: primaryProp.room2.id,
      billingMonth: "Nov 2026",
      previousReading: 1420.0,
      currentReading: 1540.0,
      unitsConsumed: 120.0,
      ratePerUnit: 9.5,
      totalAmount: 1140.0,
      discomName: "MPPKVVCL Bhopal (Commercial Tariff D-1)",
      paymentStatus: "unpaid",
      invoicePdfUrl: "https://stayconnect.in/invoices/INV-2026-11-204.pdf",
    },
  });

  // 8. In-App Direct Messaging
  const conv = await prisma.conversation.create({
    data: {
      propertyId: primaryProp.property.id,
      bookingId: booking1.id,
      hostId: host.id,
      tenantId: guest1.id,
      lastMessageAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conv.id,
      senderId: guest1.id,
      content: "Hello Rajesh uncle, I will be reaching Bhopal by 2 PM for check-in.",
      isRead: true,
      readAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conv.id,
      senderId: host.id,
      content: "Welcome Siddharth! Caretaker Suresh (+91 98450 99887) is at the gate. The room keys and biometric pass are ready.",
      isRead: false,
    },
  });

  // 9. Property Visits Queue (for Host Dashboard)
  await prisma.propertyVisit.create({
    data: {
      propertyId: primaryProp.property.id,
      visitorName: "Kavya Menon",
      visitorPhone: "+91 98200 44556",
      visitorRole: "student",
      visitType: "in_person",
      preferredDate: new Date("2026-11-30"),
      timeSlot: "Morning (10 AM - 1 PM)",
      status: "requested",
      notes: "First year engineering student from Kerala. Coming with parents.",
    },
  });

  await prisma.propertyVisit.create({
    data: {
      propertyId: primaryProp.property.id,
      visitorName: "Aditya Roy",
      visitorPhone: "+91 98111 22334",
      visitorRole: "professional",
      visitType: "live_video",
      preferredDate: new Date("2026-12-01"),
      timeSlot: "Evening (4 PM - 7 PM)",
      status: "confirmed",
      hostNotes: "Video call scheduled over WhatsApp.",
    },
  });

  // 10. Roommate Profiles
  for (const r of DEMO_ROOMMATES) {
    const rUser = await prisma.user.create({
      data: {
        phone: `+91 98000 ${Math.floor(10000 + Math.random() * 90000)}`,
        role: "student",
        isPhoneVerified: true,
        profile: {
          create: {
            displayName: r.displayName,
            occupation: r.occupation,
            city: r.city,
            bio: r.introduction,
          },
        },
      },
    });

    await prisma.roommateProfile.create({
      data: {
        userId: rUser.id,
        displayName: r.displayName,
        avatarUrl: r.avatarUrl,
        gender: r.gender,
        age: r.age,
        occupation: r.occupation,
        occupationDetail: r.occupationDetail,
        city: r.city,
        preferredLocalities: JSON.stringify(r.preferredLocalities || []),
        budgetMin: r.monthlyBudgetMin,
        budgetMax: r.monthlyBudgetMax,
        moveInDate: r.moveInDate ? new Date(r.moveInDate) : null,
        preferredFlatType: r.preferredFlatType,
        sharingPreference: r.sharingPreference,
        foodPreference: r.foodPreference,
        smokingPreference: r.smokingPreference,
        sleepHabit: r.displayName === "Ritika Choudhary" ? "early" : "night",
        dietHabit: r.foodPreference === "veg" ? "veg" : "any",
        studyHabit: "quiet",
        bio: r.introduction,
        isActive: r.isActive,
      },
    });
  }

  console.log("✓ Created roommate profiles");
  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
