<?php
// Scan categories folder for .txt files
$categoryDir = __DIR__ . '/categories';
$categories = array_filter(scandir($categoryDir), function($file) {
    return pathinfo($file, PATHINFO_EXTENSION) === 'txt';
});
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Wheel of Fortune Team Game</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <!-- <h1>Wheel of Fortune Team Game</h1> -->
        
        <!-- <div id="round-indicator" style="margin-bottom: 18px; font-weight: bold; font-size: 1.5em; background: #737c7c; color: #007bff; border-radius: 8px; padding: 12px 0; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">Ready for new round!</div> -->
        <div id="round-indicator" style="margin-bottom: 18px; font-weight: bold; font-size: 1.5em; background: #e3f0ff; color: #007bff; border-radius: 8px; padding: 12px 0; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">Ready for new round!</div>
        
        <div id="phrase-container" class="phrase-container"></div>
        <div class="team-panels">
        <div class="team-panel" id="panelA">
            <div class="team-label">Team A</div>
            <div class="team-score" id="scoreA">0</div>
        </div>
        <div class="team-panel" id="panelB">
            <div class="team-label">Team B</div>
            <div class="team-score" id="scoreB">0</div>
        </div>
        <div class="team-panel" id="panelC">
            <div class="team-label">Team C</div>
            <div class="team-score" id="scoreC">0</div>
        </div>
    </div>
        <div class="controls">
            <form id="category-form">
                <div style="display: flex; gap: 16px; align-items: center;">
                    <div style="display: flex; flex-direction: column;">
                        <label for="category-select" style="margin-bottom: 4px;">Category</label>
                        <select id="category-select" name="category" style="padding: 6px 12px; font-size: 16px;">
                            <option value="">Select Category</option>
                            <?php foreach ($categories as $cat): ?>
                                <option value="<?php echo htmlspecialchars($cat); ?>"><?php echo htmlspecialchars(pathinfo($cat, PATHINFO_FILENAME)); ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div style="display: flex; flex-direction: column;">
                        <label for="answer-number-select" style="margin-bottom: 4px;">Answer Number</label>
                        <select id="answer-number-select" name="answer-number" style="padding: 6px 12px; font-size: 16px;">
                            <option value="">Select Answer Number</option>
                        </select>
                    </div>
                    <button type="submit" id="start-btn" style="height: 40px;">Start Round</button>
                    <button type="button" id="pause-btn" style="height: 36px; background: #ffc107; color: #333; border: none; border-radius: 4px; font-weight: bold; font-size: 1em; display: none;">Pause</button>
                    <button type="button" id="fast-btn" style="height: 36px; background: #17a2b8; color: #fff; border: none; border-radius: 4px; font-weight: bold; font-size: 1em; display: none;">Fast Forward</button>
                </div>
            </form>
        </div>
        <!-- <div class="scoreboard">
          <div class="team" id="teamA">Team A: <span class="score" id="scoreA">0</span></div>
          <div class="team" id="teamB">Team B: <span class="score" id="scoreB">0</span></div>
          <div class="team" id="teamC">Team C: <span class="score" id="scoreC">0</span></div>
        </div> -->
        <!-- Host controls removed -->
        <div id="buzz-indicator" class="buzz-indicator"></div>
    </div>
    <script src="game.js"></script>
</body>
</html>
