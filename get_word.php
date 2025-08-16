<?php
// get_word.php: Returns a random line from a category file as JSON
header('Content-Type: application/json');
if (!isset($_GET['cat'])) {
    echo json_encode(['error' => 'No category selected']);
    exit;
}
$cat = basename($_GET['cat']);
$file = __DIR__ . '/categories/' . $cat;
if (!file_exists($file)) {
    echo json_encode(['error' => 'File not found']);
    exit;
}
$lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
if (!$lines || count($lines) === 0) {
    echo json_encode(['error' => 'No words found']);
    exit;
}
// Return all lines as 'words', and a random one as 'word' for backward compatibility
$word = $lines[array_rand($lines)];
echo json_encode(['word' => $word, 'words' => $lines]);
