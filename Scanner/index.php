<?php
include '../table_system/conn.php';
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AMACC QR Scanner</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700;800&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined" rel="stylesheet">
    <link rel="stylesheet" href="dashboard.css">
    <link rel="stylesheet" href="scanner.css">
    <script src="../Scanner/html5-qrcode.min.js"></script>
</head>
<body>

    <input type="checkbox" id="menu-toggle">
    <label for="menu-toggle" class="toggle" aria-label="Open menu">
        <span class="top_line"></span>
        <span class="middle_line"></span>
        <span class="bottom_line"></span>
    </label>

    <nav id="sidebar" aria-label="Main navigation">
        <div class="slide">
            <h1>Menu</h1>
            <ul>
                <li class="menu-item-has-children">
                    <a href="#" class="toggle-submenu">
                        <span class="material-symbols-outlined">table</span>
                        Tables
                        <span class="material-symbols-outlined">chevron_right</span>
                    </a>
                    <ul class="submenu">
                        <li>
                            <a href="../table_system/todaystable.php">
                                <span class="material-symbols-outlined">list</span>
                                Today's Logins
                            </a>
                        </li>
                    </ul>
                </li>

                <li>
                    <a href="http://localhost/phpmyadmin/schoolsystemdb" target="_blank">
                        <span class="material-symbols-outlined">database</span>
                        Database Admin
                    </a>
                </li>
            </ul>
        </div>
    </nav>

    <div class="main-content">
        <h2 class="page-title">AMACC QR Code Scanner</h2>

        <div class="scanner-wrapper">
            <div id="reader"></div>
        </div>

        <p id="result">
            Point QR code at the camera
        </p>

        <a href="register.php" class="register-btn">
            New Student? Register Here
        </a>
    </div>

    <script src="scanner.js"></script>

</body>
</html>