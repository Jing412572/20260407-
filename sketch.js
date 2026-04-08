let gameState = "START"; // 狀態："START" 首頁，"INTRO" 簡介畫面，"PLAYING" 遊戲中，"GAMEOVER" 遊戲結束
let targets = [];
let radarAngle = 0;
let targetColor;
let score = 0;
let message = "尋找提示的顏色目標！";
let isLoadingNext = false;
let timeLeft = 30; // 遊戲倒數時間 (秒)

// 定義一組供遊戲使用的調色盤 (RGB)
const colorPalette = [
  [255, 160, 180], // 馬卡龍粉紅
  [160, 230, 170], // 薄荷綠
  [150, 210, 255], // 寶寶藍
  [255, 235, 150], // 奶油黃
  [150, 235, 235], // 冰水藍
  [220, 180, 255]  // 薰衣草紫
];

function setup() {
  createCanvas(windowWidth, windowHeight); // 畫布改為全螢幕自動適應
  angleMode(DEGREES);     // 使用角度 (0~360度) 方便計算
  textFont('"Comic Sans MS", "Arial Rounded MT Bold", "Quicksand", sans-serif'); // 改用可愛圓潤的字型
  textStyle(BOLD);        // 設定粗體讓標題更顯眼
}

function resetGame() {
  targets = [];
  targetColor = random(colorPalette); // 隨機挑選本回合的目標顏色
  message = "尋找提示的顏色目標！";
  
  // 在畫面上隨機生成 20 個隱藏目標
  for (let i = 0; i < 20; i++) {
    let r = 15;
    let x, y, d;
    // 確保物件生成不會離畫面邊緣太近，且避開雷達中心
    do {
      x = random(r + 20, width - r - 20);
      y = random(r + 20, height - r - 20);
      d = dist(x, y, width / 2, height / 2);
    } while (d < 50); 
    
    let c = random(colorPalette);
    // 每個物件儲存座標、半徑、顏色、以及代表可見程度的透明度 (alpha)
    targets.push({ x: x, y: y, radius: r, color: c, alpha: 0, isBomb: false });
  }
  
  // 確保場上至少有一個正確解答
  targets[0].color = targetColor;

  // 在畫面上隨機生成 5 個紅色炸彈
  for (let i = 0; i < 5; i++) {
    let r = 15;
    let x, y, d;
    do {
      x = random(r + 20, width - r - 20);
      y = random(r + 20, height - r - 20);
      d = dist(x, y, width / 2, height / 2);
    } while (d < 50); 
    
    // 炸彈改成柔和的紅色
    targets.push({ x: x, y: y, radius: r, color: [255, 130, 130], alpha: 0, isBomb: true });
  }
}

function draw() {
  if (gameState === "START") {
    background(255, 248, 240); // 溫暖的奶油白背景
    
    // 可愛風格標題
    fill(255, 160, 180);
    textAlign(CENTER, CENTER);
    textSize(140);
    text("雷達找顏色", width / 2, height / 2 - 180);
    
    let btnW = 400;
    let btnH = 100;
    let btnX = width / 2 - btnW / 2;
    
    // 繪製開始遊戲按鈕
    let btnY1 = height / 2 - 30;
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY1 && mouseY < btnY1 + btnH) {
      fill(255, 170, 190); // 滑鼠懸停時的顏色 (粉)
    } else {
      fill(255, 190, 200); // 按鈕預設顏色 (淺粉)
    }
    rect(btnX, btnY1, btnW, btnH, 10);
    
    fill(120, 100, 100); // 深可可色文字
    textSize(56);
    text("開始遊戲", width / 2, btnY1 + btnH / 2);
    
    // 繪製遊戲簡介按鈕
    let btnY2 = height / 2 + 110;
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY2 && mouseY < btnY2 + btnH) {
      fill(150, 210, 255); // 滑鼠懸停時的顏色 (藍)
    } else {
      fill(180, 225, 255); // 按鈕預設顏色 (淺藍)
    }
    rect(btnX, btnY2, btnW, btnH, 10);
    
    fill(120, 100, 100);
    textSize(56);
    text("遊戲簡介", width / 2, btnY2 + btnH / 2);
    return; // 在開始畫面時，不執行後續的遊戲繪圖邏輯
  }

  // 遊戲簡介畫面的渲染邏輯
  if (gameState === "INTRO") {
    background(255, 248, 240);
    
    // 簡介標題
    fill(150, 210, 255);
    textAlign(CENTER, CENTER);
    textSize(120);
    text("遊戲簡介", width / 2, height / 2 - 280);
    
    textSize(48);
    fill(120, 100, 100); // 深可可色文字
    text("這是一款考驗觀察力與記憶力的遊戲！", width / 2, height / 2 - 180);
    text("1. 左上方會提示你需要尋找的「目標顏色」", width / 2, height / 2 - 100);
    text("2. 雷達掃描到隱藏圓點時，它們會短暫顯影", width / 2, height / 2 - 20);
    text("3. 趁著顯影期間，點擊正確顏色的圓點得分！", width / 2, height / 2 + 60);
    text("4. 答對加 10 分，答錯扣 5 分。限時 30 秒！", width / 2, height / 2 + 140);
    
    fill(255, 140, 140);
    text("5. 小心紅色的炸彈，點到會直接扣 10 秒！", width / 2, height / 2 + 220);
    
    // 繪製返回按鈕
    let btnW = 400;
    let btnH = 100;
    let btnX = width / 2 - btnW / 2;
    let btnY = height / 2 + 300; // 按鈕位置往下微調
    
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      fill(230, 220, 210);
    } else {
      fill(245, 235, 225);
    }
    rect(btnX, btnY, btnW, btnH, 10);
    
    fill(120, 100, 100);
    textSize(56);
    text("返回", width / 2, btnY + btnH / 2 + 2); // 微調垂直置中
    return;
  }

  // 遊戲結束畫面的渲染邏輯
  if (gameState === "GAMEOVER") {
    background(255, 248, 240);
    
    // 遊戲結束標題
    fill(255, 160, 180);
    textAlign(CENTER, CENTER);
    textSize(140);
    text("遊戲結束", width / 2, height / 2 - 160);
    
    textSize(72);
    fill(120, 100, 100);
    text("最終分數: " + score, width / 2, height / 2 - 20);
    
    // 繪製重新開始按鈕
    let btnW = 400;
    let btnH = 100;
    let btnX = width / 2 - btnW / 2;
    let btnY = height / 2 + 120;
    
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      fill(150, 230, 170); // 淺綠色
    } else {
      fill(180, 245, 190);
    }
    rect(btnX, btnY, btnW, btnH, 10);
    
    fill(120, 100, 100);
    textSize(56);
    text("重新開始", width / 2, btnY + btnH / 2 + 2); // 微調垂直置中
    return; // 遊戲結束時，不執行後續的遊戲繪圖邏輯
  }

  background(255, 248, 240); // 奶油白背景
  
  // 繪製雷達網格
  stroke(245, 235, 225); // 柔和的格線
  noFill();
  strokeWeight(3);
  let maxR = max(width, height) * 1.5; // 動態計算畫面所需的最大半徑
  for (let d = 200; d <= maxR; d += 200) {
    circle(width / 2, height / 2, d);
  }
  line(width / 2, 0, width / 2, height);
  line(0, height / 2, width, height / 2);
  
  // 繪製 UI 分數與提示
  fill(120, 100, 100); // 深可可色
  noStroke();
  textSize(56);
  textAlign(LEFT, TOP);
  text("分數: " + score, 40, 40);
  text(message, 40, 110);
  
  // 倒數 10 秒時，文字變成紅色並閃爍
  if (timeLeft <= 10 && timeLeft > 0) {
    if (millis() % 1000 < 500) {
      fill(255, 120, 120); // 柔和警告紅
    } else {
      fill(120, 100, 100); // 深可可色
    }
  }
  text("時間: " + ceil(timeLeft) + " 秒", 40, 180); // 顯示倒數計時，ceil() 會無條件進位
  
  // 在文字旁畫出玩家需要尋找的目標顏色
  fill(targetColor[0], targetColor[1], targetColor[2]);
  circle(650, 138, 48); 
  
  // 倒數計時邏輯：如果在等待進入下一關期間，暫停計時
  if (!isLoadingNext) {
    timeLeft -= deltaTime / 1000; // deltaTime 單位是毫秒，除以 1000 轉換成秒
    if (timeLeft <= 0) {
      timeLeft = 0;
      gameState = "GAMEOVER"; // 時間歸零，進入遊戲結束狀態
    }
  }

  // 根據分數計算雷達轉速（分數大於 0 時，每 20 分轉速加 1）
  let currentSpeed = 2 + max(0, floor(score / 20));

  // 更新雷達掃描角度
  radarAngle = (radarAngle + currentSpeed) % 360;
  
  let radarRadius = max(width, height) * 1.5; // 計算雷達掃描線的半徑長度
  
  // 繪製雷達掃描殘影漸層
  noStroke();
  let tailLength = 60; // 殘影長度 (角度)
  for (let i = 0; i < tailLength; i++) {
    let alpha = map(i, 0, tailLength, 80, 0); // 讓透明度隨著距離雷達線越遠而遞減
    fill(150, 210, 255, alpha); // 可愛的天藍色掃描殘影
    arc(width / 2, height / 2, radarRadius * 2, radarRadius * 2, radarAngle - i - 2, radarAngle - i, PIE);
  }

  // 繪製雷達掃描線
  let beamX = width / 2 + cos(radarAngle) * radarRadius;
  let beamY = height / 2 + sin(radarAngle) * radarRadius;
  stroke(150, 210, 255, 200); // 淺藍色雷達線
  strokeWeight(3);
  line(width / 2, height / 2, beamX, beamY);
  
  // 處理並繪製所有目標
  for (let i = 0; i < targets.length; i++) {
    let t = targets[i];
    
    // 取得雷達中心到該物件的角度
    let angleToTarget = atan2(t.y - height / 2, t.x - width / 2);
    if (angleToTarget < 0) angleToTarget += 360; // 統一轉換至 0~360 度
    
    // 判斷雷達掃描線是否剛好經過這個角度（給予一個容錯區間）
    let angleDiff = abs(radarAngle - angleToTarget);
    let tolerance = max(3, currentSpeed); // 根據轉速動態調整容錯度，避免轉太快時直接跳過目標
    if (angleDiff < tolerance || angleDiff > 360 - tolerance) {
      t.alpha = 255; // 被掃描到，瞬間顯影
    }
    
    // 若物件透明度大於 0，繪製並逐漸淡出
    if (t.alpha > 0) {
      t.alpha -= 3; // 漸隱效果
      noStroke();
      fill(t.color[0], t.color[1], t.color[2], t.alpha);
      circle(t.x, t.y, t.radius * 2);
      
      // 炸彈中間畫深色點點警示，一般點點則是白點增加質感
      if (t.isBomb) {
        fill(120, 100, 100, t.alpha); // 深色炸彈引信
      } else {
        fill(255, 255, 255, t.alpha);
      }
      circle(t.x, t.y, 4);
    }
  }
}

// 當瀏覽器視窗大小改變時，自動調整畫布大小，保持全螢幕
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function mousePressed() {
  if (gameState === "START") {
    let btnW = 400;
    let btnH = 100;
    let btnX = width / 2 - btnW / 2;
    let btnY1 = height / 2 - 40;
    let btnY2 = height / 2 + 100;
    
    // 檢查滑鼠是否點擊在「開始遊戲」按鈕
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY1 && mouseY < btnY1 + btnH) {
      gameState = "PLAYING";
      score = 0; // 重置分數
      timeLeft = 30; // 重置時間
      resetGame();
    }
    
    // 檢查滑鼠是否點擊在「遊戲簡介」按鈕
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY2 && mouseY < btnY2 + btnH) {
      gameState = "INTRO";
    }
    return;
  }

  if (gameState === "INTRO") {
    let btnW = 400;
    let btnH = 100;
    let btnX = width / 2 - btnW / 2;
    let btnY = height / 2 + 280;
    
    // 檢查滑鼠是否確實點擊在「返回」按鈕範圍內
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      gameState = "START";
    }
    return;
  }

  if (gameState === "GAMEOVER") {
    let btnW = 400;
    let btnH = 100;
    let btnX = width / 2 - btnW / 2;
    let btnY = height / 2 + 120;
    
    // 檢查滑鼠是否確實點擊在「重新開始」按鈕範圍內
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      gameState = "PLAYING";
      score = 0;     // 歸零分數
      timeLeft = 30; // 重新給予 30 秒
      isLoadingNext = false;
      resetGame();
    }
    return;
  }

  // 檢查是否點擊到了某個目標
  for (let i = 0; i < targets.length; i++) {
    let t = targets[i];
    let d = dist(mouseX, mouseY, t.x, t.y);
    
    // 目標必須要距離足夠近，並且是「顯影中」的狀態才能被點擊
    if (d <= t.radius && t.alpha > 50) {
      if (t.isBomb) {
        if (!isLoadingNext) {
          timeLeft -= 10; // 點到炸彈直接扣 10 秒
          message = "踩到炸彈！扣 10 秒！";
          t.alpha = 0; // 讓炸彈瞬間消失
        }
        return;
      } else if (t.color === targetColor) {
        if (!isLoadingNext) {
          score += 10; // 答對加 10 分
          message = "找到了！準備下一關...";
          isLoadingNext = true;
          // 等待 1 秒後重置進入下一關
          setTimeout(() => {
            resetGame();
            isLoadingNext = false;
          }, 1000);
        }
        return;
      } else {
        score -= 5; // 答錯扣 5 分
        message = "顏色不對，扣 5 分！";
        return;
      }
    }
  }
}
