<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Registration - AMA Scanner</title>
    <link rel="stylesheet" href="register.css">
</head>
<body>
    <div class="form-container">
        <h2>Student Registration Form</h2>
        <?php
        $message = '';
        $message_type = '';
        
        if ($_POST) {
            try {
                $pdo = new PDO('mysql:host=localhost;dbname=schoolsystem', 'root', '');
                $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                
                $stmt = $pdo->prepare("INSERT INTO students (Student_id, Name, Grade, Strand) VALUES (?, ?, ?, ?)");
                $stmt->execute([
                    $_POST['Student_id'],
                    trim($_POST['Name']),
                    $_POST['Grade'],
                    trim($_POST['Strand'])
                ]);
                
                $message = 'Student registered successfully!';
                $message_type = 'success';
            } catch (PDOException $e) {
                $message = 'Error: ' . $e->getMessage();
                $message_type = 'error';
            }
        }
        ?>
        
        <?php if ($message): ?>
            <div class="message <?php echo $message_type; ?>"><?php echo htmlspecialchars($message); ?></div>
        <?php endif; ?>
        
        <form method="POST" id="registerForm">
            <div class="form-group">
                <label for="Student_id">USN ID (Student ID):</label>
                <input type="text" id="Student_id" name="Student_id" required min="1">
            </div>
            
            <div class="form-group">
                <label for="name">Name:</label>
                <input type="text" id="Name" name="Name" required maxlength="100">
            </div>
            
            <div class="form-group">
                <label for="grade">Grade:</label>
                <select id="Grade" name="Grade" required>
                    <option value="">Select Grade</option>
                    <option value="11">11</option>
                    <option value="12">12</option>
                </select>
            </div>
            
            <div class="form-group">
                <label for="strand">Strand:</label>
                <select id="Strand" name="Strand" required>
                    <option value="">Select Strand</option>
                    <option value="STEM">STEM</option>
                    <option value="ABM">ABM</option>
                    <option value="HUMSS">HUMSS</option>
                    <option value="ICT">ICT</option>
                    <option value="GAS">GAS</option>
                </select>
            </div>
            
            <button type="submit">Register Student</button>
        </form>
        
        <p style="text-align: center; margin-top: 20px;">
            <a href="index.php">Back to Scanner</a>
        </p>
    </div>

    <script>
        document.getElementById('registerForm').addEventListener('submit', function(e) {
            const id = document.getElementById('Student_id').value;
            const name = document.getElementById('Name').value.trim();
            if (!id || !name || !document.getElementById('Grade').value || !document.getElementById('Strand').value) {
                alert('Please fill all fields.');
                e.preventDefault();
            }
        });
    </script>
</body>
</html>
