<?php
require_once __DIR__ . '/headers.php';
require_once __DIR__ . '/auth.php';

requireAuth();
$db = getDB();
$tblBookings = tableName('bookings');
$tblBClientCost = tableName('bk_client_cost');
$tblStatuses = tableName('booking_statuses');
$tblCustomers = tableName('customers');

function dashboardJson($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

$period = strtolower(trim((string)($_GET['period'] ?? 'monthly')));
if (!in_array($period, ['monthly', 'annual'], true)) {
    dashboardJson(['error' => 'Period must be monthly or annual.'], 400);
}

$periodValue = trim((string)($_GET['value'] ?? ''));
if ($periodValue === '') {
    $periodValue = $period === 'monthly' ? date('Y-m') : date('Y');
}

if ($period === 'monthly') {
    $periodStart = DateTimeImmutable::createFromFormat('!Y-m-d', $periodValue . '-01');
    $periodErrors = DateTimeImmutable::getLastErrors();
    if (
        !$periodStart ||
        ($periodErrors !== false && ($periodErrors['warning_count'] > 0 || $periodErrors['error_count'] > 0)) ||
        $periodStart->format('Y-m') !== $periodValue
    ) {
        dashboardJson(['error' => 'A valid month in YYYY-MM format is required.'], 400);
    }
    $periodEnd = $periodStart->modify('first day of next month');
} else {
    if (!preg_match('/^\d{4}$/', $periodValue) || (int)$periodValue < 2000 || (int)$periodValue > (int)date('Y')) {
        dashboardJson(['error' => 'A valid year is required.'], 400);
    }
    $periodStart = DateTimeImmutable::createFromFormat('!Y-m-d', $periodValue . '-01-01');
    $periodEnd = $periodStart->modify('+1 year');
}

$periodStartDate = $periodStart->format('Y-m-d');
$periodEndDateExclusive = $periodEnd->format('Y-m-d');
$periodDays = (int)$periodStart->diff($periodEnd)->days;
$referenceDate = date('Y-m-d');

try {
    $stmt = $db->prepare(
        "SELECT
            COALESCE(SUM(COALESCE(b.trips_number, 0)), 0) AS period_trips,
            COALESCE(SUM(COALESCE(cc.total_amount, 0)), 0) AS period_total_rates
        FROM `{$tblBookings}` b
        LEFT JOIN `{$tblBClientCost}` cc ON cc.booking_id = b.booking_id
        WHERE b.delivery_date >= ? AND b.delivery_date < ?"
    );
    $stmt->execute([$periodStartDate, $periodEndDateExclusive]);
    $summary = $stmt->fetch();

    $statusStmt = $db->query(
        "SELECT bs.status_name, COUNT(b.booking_id) AS booking_count
        FROM `{$tblStatuses}` bs
        LEFT JOIN `{$tblBookings}` b ON b.status_id = bs.status_id
        GROUP BY bs.status_id, bs.status_name
        ORDER BY bs.status_name"
    );
    $statusCounts = $statusStmt->fetchAll();

    $attentionStmt = $db->prepare(
        "SELECT
            COALESCE(SUM(CASE
                WHEN b.delivery_date < ? AND (bs.status_name IS NULL OR bs.status_name NOT IN ('Delivered', 'Completed', 'Cancelled', 'Canceled', 'Declined'))
                THEN 1 ELSE 0
            END), 0) AS overdue_count,
            COALESCE(SUM(CASE
                WHEN b.delivery_date BETWEEN ? AND DATE_ADD(?, INTERVAL 6 DAY)
                    AND (bs.status_name IS NULL OR bs.status_name NOT IN ('Delivered', 'Completed', 'Cancelled', 'Canceled', 'Declined'))
                THEN 1 ELSE 0
            END), 0) AS upcoming_count,
            COALESCE(SUM(CASE WHEN bs.status_name = 'Under Review' THEN 1 ELSE 0 END), 0) AS pending_approval_count
        FROM `{$tblBookings}` b
        LEFT JOIN `{$tblStatuses}` bs ON bs.status_id = b.status_id"
    );
    $attentionStmt->execute([$referenceDate, $referenceDate, $referenceDate]);
    $attentionCounts = $attentionStmt->fetch();

    $deliveryListSql = "SELECT b.booking_id, b.booking_no, b.delivery_date, bs.status_name, c.customer_name
        FROM `{$tblBookings}` b
        LEFT JOIN `{$tblStatuses}` bs ON bs.status_id = b.status_id
        LEFT JOIN `{$tblCustomers}` c ON c.customer_id = b.customer_id";
    $activeBookingsSql = " AND (bs.status_name IS NULL OR bs.status_name NOT IN ('Delivered', 'Completed', 'Cancelled', 'Canceled', 'Declined'))";

    $overdueStmt = $db->prepare(
        $deliveryListSql . " WHERE b.delivery_date < ?" . $activeBookingsSql .
        " ORDER BY b.delivery_date ASC, b.booking_id DESC LIMIT 5"
    );
    $overdueStmt->execute([$referenceDate]);

    $upcomingStmt = $db->prepare(
        $deliveryListSql . " WHERE b.delivery_date BETWEEN ? AND DATE_ADD(?, INTERVAL 6 DAY)" . $activeBookingsSql .
        " ORDER BY b.delivery_date ASC, b.booking_id DESC LIMIT 5"
    );
    $upcomingStmt->execute([$referenceDate, $referenceDate]);

    $pendingStmt = $db->prepare(
        "SELECT b.booking_id, b.booking_no, b.delivery_date, bs.status_name, c.customer_name
        FROM `{$tblBookings}` b
        JOIN `{$tblStatuses}` bs ON bs.status_id = b.status_id
        LEFT JOIN `{$tblCustomers}` c ON c.customer_id = b.customer_id
        WHERE bs.status_name = 'Under Review'
        ORDER BY b.created_at DESC, b.booking_id DESC
        LIMIT 5"
    );
    $pendingStmt->execute();

    dashboardJson([
        'period' => $period,
        'period_value' => $periodValue,
        'period_start' => $periodStartDate,
        'period_end' => $periodEnd->modify('-1 day')->format('Y-m-d'),
        'period_days' => $periodDays,
        'reference_date' => $referenceDate,
        'period_trips' => (float)$summary['period_trips'],
        'period_total_rates' => (float)$summary['period_total_rates'],
        'average_daily_trips' => $periodDays > 0 ? (float)$summary['period_trips'] / $periodDays : 0,
        'average_daily_rates' => $periodDays > 0 ? (float)$summary['period_total_rates'] / $periodDays : 0,
        'status_counts' => array_map(static function ($row) {
            return [
                'status_name' => $row['status_name'],
                'booking_count' => (int)$row['booking_count'],
            ];
        }, $statusCounts),
        'overdue_count' => (int)$attentionCounts['overdue_count'],
        'overdue_bookings' => $overdueStmt->fetchAll(),
        'upcoming_count' => (int)$attentionCounts['upcoming_count'],
        'upcoming_bookings' => $upcomingStmt->fetchAll(),
        'pending_approval_count' => (int)$attentionCounts['pending_approval_count'],
        'pending_approvals' => $pendingStmt->fetchAll(),
    ]);
} catch (PDOException $e) {
    error_log('Dashboard summary error: ' . $e->getMessage());
    dashboardJson(['error' => 'Unable to load dashboard summary.'], 500);
}
