const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("\n--- 👥 USERS ---");
  const users = await prisma.user.findMany();
  console.table(users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role })));

  console.log("\n--- 📅 EVENTS ---");
  const events = await prisma.event.findMany();
  console.table(events.map(e => ({ id: e.id, name: e.name, price: e.ticketPrice, available: e.availableTickets })));

  console.log("\n--- 🎟️ BOOKINGS ---");
  const bookings = await prisma.booking.findMany({ include: { event: true } });
  console.table(bookings.map(b => ({ 
    id: b.id, 
    user: b.userName, 
    event: b.event.name, 
    tickets: b.ticketsBooked, 
    status: b.paymentStatus 
  })));
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
