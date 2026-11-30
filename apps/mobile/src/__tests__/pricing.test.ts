import {
  COMMISSION_RATE,
  DEPOSIT_RATE,
  ownerPayout,
  platformCommission,
  securityDeposit,
} from '@bairho/shared';

describe('money rules', () => {
  it('uses the decided rates', () => {
    expect(DEPOSIT_RATE).toBe(0.5);
    expect(COMMISSION_RATE).toBe(0.3);
  });

  it('security deposit is 50% of the rental total', () => {
    expect(securityDeposit(2400)).toBe(1200); // 2 days × ৳1,200
    expect(securityDeposit(45000)).toBe(22500); // a month
    expect(securityDeposit(350)).toBe(175); // an hour
  });

  it('commission is 30%, the owner receives the rest', () => {
    expect(platformCommission(2400)).toBe(720);
    expect(ownerPayout(2400)).toBe(1680);
  });

  it('rounds to whole taka and never loses money between owner and platform', () => {
    for (const total of [1, 95, 175, 999, 1250, 3333, 60000]) {
      expect(Number.isInteger(securityDeposit(total))).toBe(true);
      expect(platformCommission(total) + ownerPayout(total)).toBe(total);
    }
  });

  it('accepts admin-configured rates', () => {
    expect(securityDeposit(1000, 0.4)).toBe(400);
    expect(ownerPayout(1000, 0.25)).toBe(750);
  });
});
