/**
 * DEVELOPMENT-ONLY fictional users. Owner names match the mobile sample owners;
 * renter names are generated from invented first/last names. Phone numbers use the
 * 01700-000xxx block so they are obviously fake.
 */
import type { AdminUser, VerificationStatus } from '@/lib/types';

import { between, pick, seededRandom } from './random';

const phone = (n: number) => `+880 1700-000${String(n).padStart(3, '0')}`;

type OwnerSeed = Pick<AdminUser, 'id' | 'name' | 'city' | 'joinedAt' | 'verification'> & { ownerType: 'individual' | 'shop' };

const OWNER_SEEDS: OwnerSeed[] = [
  { id: 'own-01', name: 'Rafiq Ahmed', ownerType: 'individual', city: 'Dhaka', joinedAt: '2025-03-12', verification: 'verified' },
  { id: 'own-02', name: 'Banani Ride Hub', ownerType: 'shop', city: 'Dhaka', joinedAt: '2024-11-02', verification: 'verified' },
  { id: 'own-03', name: 'Nusrat Jahan', ownerType: 'individual', city: 'Dhaka', joinedAt: '2025-06-20', verification: 'verified' },
  { id: 'own-04', name: 'Tanvir Hasan', ownerType: 'individual', city: 'Chattogram', joinedAt: '2026-08-05', verification: 'pending' },
  { id: 'own-05', name: 'Port City Moto Rentals', ownerType: 'shop', city: 'Chattogram', joinedAt: '2025-01-18', verification: 'verified' },
  { id: 'own-06', name: 'Sabbir Rahman', ownerType: 'individual', city: 'Dhaka', joinedAt: '2025-09-09', verification: 'verified' },
  { id: 'own-07', name: 'Tea Valley Trail Rides', ownerType: 'shop', city: 'Sylhet', joinedAt: '2025-04-27', verification: 'verified' },
  { id: 'own-08', name: 'Mehedi Hasan', ownerType: 'individual', city: 'Dhaka', joinedAt: '2025-12-01', verification: 'verified' },
  { id: 'own-09', name: 'Farhana Akter', ownerType: 'individual', city: 'Dhaka', joinedAt: '2026-11-24', verification: 'pending' },
  { id: 'own-10', name: 'Uttara Bike Point', ownerType: 'shop', city: 'Dhaka', joinedAt: '2026-11-27', verification: 'pending' },
];

const OWNERS: AdminUser[] = OWNER_SEEDS.map((owner, index) => ({
  ...owner,
  role: 'owner',
  phone: phone(index + 2),
  email: owner.ownerType === 'shop' ? `${owner.id}@example.com` : null,
  accountStatus: 'active',
  lastActiveAt: '2026-11-30',
}));

const FIRST = ['Arif', 'Sadia', 'Nabil', 'Tasnim', 'Rakib', 'Mim', 'Fahim', 'Jannat', 'Shuvo', 'Anika', 'Imran', 'Riya', 'Sakib', 'Lamia', 'Tanjim', 'Nadia', 'Hasib', 'Orin', 'Zubair', 'Puja'];
const LAST = ['Hossain', 'Islam', 'Chowdhury', 'Karim', 'Rahman', 'Sarker', 'Uddin', 'Khan', 'Begum', 'Das', 'Alam', 'Mollah'];
const CITIES = ['Dhaka', 'Dhaka', 'Dhaka', 'Dhaka', 'Chattogram', 'Sylhet'];

function makeRenters(count: number): AdminUser[] {
  const random = seededRandom(20261201);
  const renters: AdminUser[] = [];
  for (let i = 1; i <= count; i++) {
    const first = pick(random, FIRST);
    const last = pick(random, LAST);
    const joined = new Date(Date.UTC(2026, between(random, 0, 10), between(random, 1, 28)));
    const roll = random();
    const verification: VerificationStatus = roll < 0.6 ? 'verified' : roll < 0.78 ? 'pending' : roll < 0.93 ? 'unverified' : 'rejected';
    renters.push({
      id: `ren-${String(i).padStart(3, '0')}`,
      name: `${first} ${last}`,
      phone: phone(100 + i),
      email: random() < 0.6 ? `${first}.${last}${i}@example.com`.toLowerCase() : null,
      role: 'renter',
      accountStatus: i % 17 === 0 ? 'suspended' : 'active',
      verification,
      city: pick(random, CITIES),
      joinedAt: joined.toISOString().slice(0, 10),
      lastActiveAt: new Date(Date.UTC(2026, 10, between(random, 1, 30))).toISOString().slice(0, 10),
    });
  }
  return renters;
}

export const MOCK_USERS: AdminUser[] = [...OWNERS, ...makeRenters(48)];
