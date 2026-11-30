/**
 * Help centre answers. Only DECIDED business rules are stated as fact; open
 * policies (late returns, damage) say they are being finalised.
 */
export interface Faq {
  question: string;
  answer: string;
}

export interface FaqSection {
  title: string;
  items: Faq[];
}

export const FAQ_SECTIONS: readonly FaqSection[] = [
  {
    title: 'Booking and payment',
    items: [
      {
        question: 'How do I book a bike?',
        answer:
          'Open a bike, tap Book now, choose hourly, daily or monthly rental, pick your dates, choose two helmets, review the price and accept the safety agreement.',
      },
      {
        question: 'What fees are there?',
        answer:
          'The rental charge, helmets (per day), doorstep delivery if you choose it, and a flat ৳500 BairHo service fee per booking. Every booking also has a refundable security deposit.',
      },
      {
        question: 'How does the security deposit work?',
        answer:
          'The deposit is 50% of the rental charge. It is paid with the booking and returned after the bike passes the return check.',
      },
      {
        question: 'How do I pay?',
        answer: 'Payment is online. In-app payment is not live yet in this version, so no money is taken.',
      },
    ],
  },
  {
    title: 'Pickup and return',
    items: [
      {
        question: 'Can the bike be delivered to me?',
        answer:
          'Yes. BairHo staff can deliver the bike to your door for a delivery fee, or you can pick it up yourself for free. Pickup and return are between 7 AM and 10 PM.',
      },
      {
        question: 'What happens at handover?',
        answer:
          'BairHo staff check your NID and driving licence in person, and photos of the bike are taken at pickup and return to protect both you and the owner.',
      },
      {
        question: 'Why do I need two helmets?',
        answer:
          'Helmets are mandatory for both the rider and the passenger, so every booking includes two. BairHo supplies them in your chosen sizes.',
      },
    ],
  },
  {
    title: 'Account and verification',
    items: [
      {
        question: 'Which documents do I need?',
        answer:
          'Your National ID (front and back), your driving licence (front and back) and a selfie. Add them under Profile → Document verification.',
      },
      {
        question: 'Can I cancel a booking?',
        answer:
          'You can cancel an upcoming booking from its details page. Cancel 24 hours or more before pickup for a full refund. If you cancel within 24 hours of pickup, half of the charges (rental, helmets, delivery and service fee) are refunded. Your security deposit is always returned in full.',
      },
    ],
  },
];
