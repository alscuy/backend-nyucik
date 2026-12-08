import { pool } from "../config/database";
import { refundBooking, machineInfo } from "./booking.service";

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const CHECK_INTERVAL_MS = 60 * 1000;

/**
 * Auto-cancel machines and bookings with BOOKED / PENDING / CONFIRMED status
 * (if not paid/started) for more than 5 minutes since creation/booking.
 */
export const autoCancelExpiredBookings = async () => {
  try {
    const batasWaktu = new Date(Date.now() - FIVE_MINUTES_MS);

    const [expiredBookings]: any = await pool.query(
      `SELECT id, user_id, machine_type, washing_machine_id, drying_machine_id, total_price, status
       FROM bookings
       WHERE status IN ('PENDING', 'CONFIRMED') AND created_at < ?`,
      [batasWaktu]
    );

    for (const booking of expiredBookings) {
      await pool.getConnection().then(async (conn) => {
        try {
          await conn.beginTransaction();

          if (booking.status === 'CONFIRMED') {
            const [userRows]: any = await conn.query(
              "SELECT balance FROM users WHERE id = ? FOR UPDATE",
              [booking.user_id]
            );
            if (userRows.length > 0) {
              const before = Number(userRows[0].balance);
              const refund = Number(booking.total_price);
              const after = before + refund;

              await conn.query("UPDATE users SET balance = ? WHERE id = ?", [after, booking.user_id]);
              await conn.query(
                `INSERT INTO wallet_transactions (user_id, type, amount, balance_before, balance_after, reference_type, reference_id, description)
                 VALUES (?, 'REFUND', ?, ?, ?, 'BOOKING', ?, ?)`,
                [booking.user_id, refund, before, after, booking.id, `Auto-cancel refund laundry #${booking.id}`]
              );
            }
          }

          await conn.query("UPDATE bookings SET status = 'CANCELLED' WHERE id = ?", [booking.id]);

          const { machineColumn, table } = machineInfo(booking);
          const machineId = booking[machineColumn];
          if (machineId) {
            await conn.query(`UPDATE ${table} SET status = 'AVAILABLE', last_booked_at = NULL WHERE id = ?`, [machineId]);
          }

          await conn.commit();
          conn.release();
        } catch (e) {
          await conn.rollback();
          conn.release();
          console.error(`[Auto-Cancel] Gagal cancel booking #${booking.id}:`, e);
        }
      });
    }

    await pool.query(
      `UPDATE washing_machines
       SET status = 'AVAILABLE', last_booked_at = NULL
       WHERE status = 'BOOKED' AND last_booked_at < ?`,
      [batasWaktu]
    );

    await pool.query(
      `UPDATE drying_machines
       SET status = 'AVAILABLE', last_booked_at = NULL
       WHERE status = 'BOOKED' AND last_booked_at < ?`,
      [batasWaktu]
    );
  } catch (err) {
    console.error("[Auto-Cancel] Gagal menjalankan pengecekan:", err);
  }
};

export const startAutoCancelScheduler = () => {
  console.log("[Auto-Cancel] Scheduler active - checks every 1 minute");
  autoCancelExpiredBookings();
  setInterval(autoCancelExpiredBookings, CHECK_INTERVAL_MS);
};
