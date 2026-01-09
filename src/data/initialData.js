export const initialUsers = [
    { id: '1', name: 'Alex Kumar', email: 'alex@email.com', avatar: '👨' },
    { id: '2', name: 'Priya Shah', email: 'priya@email.com', avatar: '👩' },
    { id: '3', name: 'John Doe', email: 'john@email.com', avatar: '👨‍💼' },
    { id: '4', name: 'Sarah Lee', email: 'sarah@email.com', avatar: '👩‍💼' }
];

export const initialTrips = [
    {
        id: '1',
        name: 'Goa Beach Trip',
        destination: 'Goa, India',
        startDate: '2025-01-15',
        endDate: '2025-01-20',
        members: ['1', '2', '3'],
        budget: 45000,
        status: 'active',
        image: '🏖️'
    },
    {
        id: '2',
        name: 'Manali Adventure',
        destination: 'Manali, HP',
        startDate: '2025-02-10',
        endDate: '2025-02-15',
        members: ['1', '4'],
        budget: 35000,
        status: 'planning',
        image: '⛰️'
    }
];

export const initialExpenses = [
    { id: '1', tripId: '1', description: 'Flight Tickets', amount: 15000, category: 'transport', paidBy: '1', splitBetween: ['1', '2', '3'], date: '2025-01-15' },
    { id: '2', tripId: '1', description: 'Hotel Booking', amount: 12000, category: 'accommodation', paidBy: '2', splitBetween: ['1', '2', '3'], date: '2025-01-16' },
    { id: '3', tripId: '1', description: 'Beach Dinner', amount: 2400, category: 'food', paidBy: '1', splitBetween: ['1', '2', '3'], date: '2025-01-16' },
    { id: '4', tripId: '1', description: 'Water Sports', amount: 4500, category: 'activities', paidBy: '3', splitBetween: ['1', '2', '3'], date: '2025-01-17' }
];

export const initialItinerary = [
    { id: '1', tripId: '1', day: 1, title: 'Arrival & Beach', time: '10:00 AM', location: 'Calangute Beach', description: 'Check-in and beach relaxation' },
    { id: '2', tripId: '1', day: 2, title: 'Water Sports', time: '9:00 AM', location: 'Baga Beach', description: 'Jet skiing and parasailing' },
    { id: '3', tripId: '1', day: 3, title: 'Old Goa Tour', time: '11:00 AM', location: 'Old Goa Churches', description: 'Historical site visit' }
];
