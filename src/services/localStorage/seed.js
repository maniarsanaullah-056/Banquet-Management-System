import dayjs from 'dayjs';
import { STORAGE_KEYS } from './keys';
import { createId } from '../../utils/id';

const today = dayjs();

export const createSeedData = () => {
  const admin = {
    id: createId('admin'),
    name: 'Banquet Admin',
    email: '',
    phone: '',
    password: '',
    role: 'admin',
    createdAt: today.toISOString(),
  };

  const halls = [
    {
      id: 'hall_royal',
      name: 'Royal Grand Hall',
      description: 'Our signature hall with crystal chandeliers, premium stage, and an elegant ambiance for grand weddings and receptions.',
      capacity: 500,
      minGuests: 100,
      pricePerEvent: 350000,
      pricePerHour: 35000,
      pricingType: 'event',
      image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=80&auto=format&fit=crop',
      gallery: [
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=1200&q=80&auto=format&fit=crop',
      ],
      facilities: ['Air Conditioning', 'Bridal Room', 'Stage', 'Sound System', 'LED Lighting', 'Valet Parking', 'Generator Backup'],
      cateringOptions: ['In-house Catering', 'External Catering Allowed', 'Custom Menu'],
      decorationOptions: ['Floral Stage', 'Theme Decor', 'Premium Lighting'],
      seatingArrangements: ['Round Table', 'Theatre', 'Long Table'],
      isActive: true,
      featured: true,
      createdAt: today.subtract(30, 'day').toISOString(),
    },
    {
      id: 'hall_crystal',
      name: 'Crystal Ballroom',
      description: 'A sophisticated ballroom perfect for corporate events, engagements, and intimate celebrations with modern decor.',
      capacity: 300,
      minGuests: 60,
      pricePerEvent: 220000,
      pricePerHour: 25000,
      pricingType: 'event',
      image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80&auto=format&fit=crop',
      gallery: [
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&q=80&auto=format&fit=crop',
      ],
      facilities: ['Air Conditioning', 'Projector', 'Sound System', 'Parking', 'Wi-Fi', 'Generator Backup'],
      cateringOptions: ['In-house Catering', 'Snacks & Hi-Tea'],
      decorationOptions: ['Minimal Decor', 'Corporate Setup', 'Floral Stage'],
      seatingArrangements: ['Theatre', 'Classroom', 'Round Table'],
      isActive: true,
      featured: true,
      createdAt: today.subtract(25, 'day').toISOString(),
    },
    {
      id: 'hall_garden',
      name: 'Garden Pavilion',
      description: 'An open-air inspired pavilion with lush decor, ideal for mehndi, birthdays, and daytime family gatherings.',
      capacity: 200,
      minGuests: 40,
      pricePerEvent: 150000,
      pricePerHour: 18000,
      pricingType: 'event',
      image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=1200&q=80&auto=format&fit=crop',
      gallery: [
        'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=1200&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=1200&q=80&auto=format&fit=crop',
      ],
      facilities: ['Outdoor Setup', 'Stage', 'Sound System', 'Parking', 'Catering Area', 'Lighting'],
      cateringOptions: ['BBQ Station', 'In-house Catering', 'Live Counters'],
      decorationOptions: ['Mehndi Decor', 'Birthday Theme', 'Floral Canopy'],
      seatingArrangements: ['Lounge', 'Round Table', 'Mixed Seating'],
      isActive: true,
      featured: false,
      createdAt: today.subtract(20, 'day').toISOString(),
    },
  ];

  const customers = [
    { id: 'cust_1', name: 'Khan', phone: '03001112233', email: '', createdAt: today.subtract(10, 'day').toISOString() },
    { id: 'cust_2', name: 'Hassan Raza', phone: '03215556677', email: '', createdAt: today.subtract(8, 'day').toISOString() },
    { id: 'cust_3', name: 'Malik', phone: '03334445566', email: '', createdAt: today.subtract(3, 'day').toISOString() },
  ];

  const bookings = [
    {
      id: 'book_1',
      reference: 'BK-DEMO-1001',
      customerId: 'cust_1',
      customerName: 'Ayesha Khan',
      phone: '03001112233',
      email: 'ayesha.khan@example.com',
      eventType: 'Wedding Reception',
      hallId: 'hall_royal',
      hallName: 'Royal Grand Hall',
      eventDate: today.add(7, 'day').format('YYYY-MM-DD'),
      startTime: '18:00',
      endTime: '23:00',
      guestCount: 1000,
      totalAmount: 350000,
      foodRequirements: 'Full dinner buffet',
      cateringRequirements: 'In-house Catering',
      decorationRequirements: 'Floral Stage',
      stageRequirements: 'Yes',
      parkingRequirements: 'Valet Parking',
      additionalFacilities: ['LED Lighting', 'Bridal Room'],
      specialInstructions: 'Bride entry at 8:00 PM.',
      status: 'confirmed',
      createdAt: today.subtract(10, 'day').toISOString(),
    },
    {
      id: 'book_2',
      reference: 'BK-DEMO-1002',
      customerId: 'cust_2',
      customerName: 'Hassan Raza',
      phone: '03215556677',
      email: 'hassan.raza@example.com',
      eventType: 'Corporate Seminar',
      hallId: 'hall_crystal',
      hallName: 'Crystal Ballroom',
      eventDate: today.add(2, 'day').format('YYYY-MM-DD'),
      startTime: '10:00',
      endTime: '14:00',
      guestCount: 180,
      totalAmount: 220000,
      foodRequirements: 'Hi-tea and lunch',
      cateringRequirements: 'Snacks & Hi-Tea',
      decorationRequirements: 'Corporate Setup',
      stageRequirements: 'Projector and podium',
      parkingRequirements: 'Reserved parking',
      additionalFacilities: ['Projector', 'Wi-Fi'],
      specialInstructions: 'Need two wireless mics.',
      status: 'pending',
      createdAt: today.subtract(2, 'day').toISOString(),
    },
    {
      id: 'book_3',
      reference: 'BK-DEMO-1003',
      customerId: 'cust_3',
      customerName: 'Sara Malik',
      phone: '03334445566',
      email: '',
      eventType: 'Birthday Party',
      hallId: 'hall_garden',
      hallName: 'Garden Pavilion',
      eventDate: today.subtract(5, 'day').format('YYYY-MM-DD'),
      startTime: '16:00',
      endTime: '20:00',
      guestCount: 120,
      totalAmount: 150000,
      foodRequirements: 'Snacks and dinner',
      cateringRequirements: 'BBQ Station',
      decorationRequirements: 'Birthday Theme',
      stageRequirements: 'Small stage',
      parkingRequirements: 'General parking',
      additionalFacilities: ['Sound System'],
      specialInstructions: 'Chocolate theme cake table.',
      status: 'completed',
      createdAt: today.subtract(12, 'day').toISOString(),
    },
  ];

  const payments = [
    {
      id: 'pay_1',
      bookingId: 'book_1',
      amount: 150000,
      method: 'Bank Transfer',
      type: 'advance',
      date: today.subtract(9, 'day').format('YYYY-MM-DD'),
      reference: 'TRX-ROYAL-001',
      notes: 'Advance payment received.',
      createdAt: today.subtract(9, 'day').toISOString(),
    },
    {
      id: 'pay_2',
      bookingId: 'book_3',
      amount: 50000,
      method: 'Cash',
      type: 'advance',
      date: today.subtract(11, 'day').format('YYYY-MM-DD'),
      reference: 'CASH-003-ADV',
      notes: 'Advance on booking.',
      createdAt: today.subtract(11, 'day').toISOString(),
    },
    {
      id: 'pay_3',
      bookingId: 'book_3',
      amount: 100000,
      method: 'Cash',
      type: 'final',
      date: today.subtract(5, 'day').format('YYYY-MM-DD'),
      reference: 'CASH-003-FINAL',
      notes: 'Final payment on event day.',
      createdAt: today.subtract(5, 'day').toISOString(),
    },
  ];

  const expenses = [
    { id: 'exp_1', title: 'Staff wages (week)', category: 'Staff', amount: 45000, date: today.subtract(6, 'day').format('YYYY-MM-DD'), description: 'Service staff weekly wages.', createdAt: today.subtract(6, 'day').toISOString() },
    { id: 'exp_2', title: 'Electricity bill', category: 'Electricity', amount: 28500, date: today.subtract(4, 'day').format('YYYY-MM-DD'), description: 'Monthly electricity bill.', createdAt: today.subtract(4, 'day').toISOString() },
    { id: 'exp_3', title: 'Hall maintenance', category: 'Maintenance', amount: 15000, date: today.subtract(2, 'day').format('YYYY-MM-DD'), description: 'AC servicing and minor repairs.', createdAt: today.subtract(2, 'day').toISOString() },
  ];

  const settings = {
    businessName: 'Multi-Talent Banquet',
    tagline: 'Where Every Celebration Becomes a Memory',
    phone: '+92 300 1234567',
    email: 'info@multitalentbanquet.com',
    address: 'Main Boulevard, Lahore, Pakistan',
    currency: 'PKR',
    taxPercent: 0,
  };

  return { admin, halls, customers, bookings, payments, expenses, settings };
};

export const initializeStorage = (storage) => {
  const meta = storage.get(STORAGE_KEYS.META, null);
  if (meta && meta.initialized) return false;

  const seed = createSeedData();
  storage.set(STORAGE_KEYS.ADMIN, seed.admin);
  storage.set(STORAGE_KEYS.HALLS, seed.halls);
  storage.set(STORAGE_KEYS.CUSTOMERS, seed.customers);
  storage.set(STORAGE_KEYS.BOOKINGS, seed.bookings);
  storage.set(STORAGE_KEYS.PAYMENTS, seed.payments);
  storage.set(STORAGE_KEYS.EXPENSES, seed.expenses);
  storage.set(STORAGE_KEYS.SETTINGS, seed.settings);
  storage.set(STORAGE_KEYS.SESSION, null);
  storage.setMeta({ initialized: true, initializedAt: new Date().toISOString() });
  return true;
};

export const resetDemoData = (storage) => {
  storage.clearAppData();
  return initializeStorage(storage);
};
