export type BookingData = {
  service: string;
  fullName: string;
  nationalId: string;
  email: string;
  preferredTime: string;
};

// Invented data. The ID is the example number printed on the form itself.
// The portal saves nothing, so fixed values are safe in parallel runs and need no cleanup.
export const validBooking: BookingData = {
  service: 'Renew a passport',
  fullName: 'Test Citizen',
  nationalId: '29001011234567',
  email: 'test.citizen@example.com',
  preferredTime: 'Morning (09:00 to 12:00)',
};
