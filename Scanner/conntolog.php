<?php
header('Content-Type: application/json');

date_default_timezone_set('Asia/Manila');

$conn = new mysqli("localhost",
                   "root", 
                   "",  
                   "schoolsystem");

if ($conn->connect_error) {
    echo json_encode(["success" => false, 
                      "message" => "DB connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['qr'])) {
    echo json_encode(["success" => false, 
                      "message" => "No QR data"]);
    exit;
}

$qr_data = json_decode($data['qr'], true);
if (!$qr_data || !isset($qr_data['student_id'])) {
    echo json_encode(["success" => false, 
                      "message" => "Invalid QR format"]);
    exit;
}
$student_id = trim($qr_data['student_id']);

$check = $conn->prepare("SELECT * FROM students WHERE Student_id = ?");
$check->bind_param("s", $student_id);
$check->execute();
$result = $check->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["success" => false, 
                      "message" => "Student not found"]);
    exit;
}

$row        = $result->fetch_assoc();
$student_id = $row['Student_id'];
$name       = $row['Name'];
$grade      = (int)$row['Grade'];
$strand     = $row['Strand'];

// ✅ Cooldown check — ignore scans within 3 seconds of last scan
$cooldown = $conn->prepare("
    SELECT COUNT(*) as total 
    FROM logs 
    WHERE Student_id = ? 
    AND `Time` >= NOW() - INTERVAL 3 SECOND
");
$cooldown->bind_param("s", $student_id);
$cooldown->execute();
$recent = $cooldown->get_result()->fetch_assoc()['total'];

if ($recent > 0) {
    echo json_encode(["success" => false, 
                      "message" => "Please wait before scanning again"]);
    exit;
}

$today = date("Y-m-d");

$countQuery = $conn->prepare("
    SELECT COUNT(*) as total 
    FROM logs 
    WHERE Student_id = ? 
    AND DATE(CONVERT_TZ(`Time`, '+00:00', '+08:00')) = ?
");
$countQuery->bind_param("ss", $student_id, $today);
$countQuery->execute();
$total = $countQuery->get_result()->fetch_assoc()['total'];

if ($total == 0) {
    $status = "IN";
} elseif ($total == 1) {
    $status = "OUT";
} else {
    echo json_encode(["success" => false, 
                      "message" => "Already completed IN and OUT for today"]);
    exit;
}

$insert = $conn->prepare("
    INSERT INTO logs (Student_id, Name, Grade, Strand, Status)
    VALUES (?, ?, ?, ?, ?)
");
$insert->bind_param("ssiss", $student_id, $name, $grade, $strand, $status);

if ($insert->execute()) {
    echo json_encode(["success" => true, 
                      "message" => "$status recorded", 
                      "name" => $name]);
} else {
    echo json_encode(["success" => false, 
                      "message" => "Insert failed: " . $insert->error]);
}

$conn->close();
?>