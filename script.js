// ローカルストレージからメニューと履歴をロード
let items = JSON.parse(localStorage.getItem('dietItems')) || [
    "スクワット10回",
    "腹筋20回",
    "腕立て伏せ15回",
    "外を15分歩く",
    "縄跳び50回",
    "ストレッチ10分",
    "階段を5階分上り下り",
    "プランク1分",
];
let history = JSON.parse(localStorage.getItem('dietHistory')) || [];

// HTML要素を取得
const newItemInput = document.getElementById('new-item');
const addButton = document.getElementById('add-button');
const itemListContainer = document.getElementById('item-list');
const spinButton = document.getElementById('spin-button');
const spinningItemsDiv = document.getElementById('spinning-items');
const initialMessageSpan = document.getElementById('initial-message');
const resultBox = document.getElementById('result-box');
const recordSection = document.getElementById('record-section');
const recordButton = document.getElementById('record-button');
const calendarContainer = document.getElementById('calendar-container');
const customAlert = document.getElementById('custom-alert');
const alertMessage = document.getElementById('alert-message');

let lastResultItem = null;
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

// カスタムメッセージボックスの表示
function showAlert(message) {
    alertMessage.innerHTML = message;
    customAlert.classList.remove('hidden');
    setTimeout(() => {
        customAlert.classList.add('hidden');
    }, 5000);
}

// メニューリストを画面に表示
function renderItems() {
    itemListContainer.innerHTML = '';
    items.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'item';
        itemDiv.innerHTML = `
            <span>${item}</span>
            <button class="delete-btn" data-index="${index}">&times;</button>
        `;
        itemListContainer.appendChild(itemDiv);
    });
    // ローカルストレージを更新
    localStorage.setItem('dietItems', JSON.stringify(items));
}

// 新しいメニューを追加
addButton.addEventListener('click', () => {
    const newItemText = newItemInput.value.trim();
    if (newItemText !== '') {
        items.push(newItemText);
        newItemInput.value = '';
        renderItems();
    }
});

// Enterキーでメニューを追加
newItemInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addButton.click();
    }
});

// メニューを削除
itemListContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const index = parseInt(e.target.dataset.index, 10);
        items.splice(index, 1);
        renderItems();
    }
});

// ルーレットを回す
spinButton.addEventListener('click', () => {
    if (items.length === 0) {
        showAlert('ルーレットを回すには、メニューを追加してください！');
        return;
    }

    spinButton.disabled = true;
    recordSection.classList.add('hidden');
    initialMessageSpan.classList.add('hidden');
    resultBox.style.height = `${resultBox.offsetHeight}px`; // 現在の高さを固定

    // ルーレットの表示内容を作成
    const spinningContent = document.createElement('div');
    spinningContent.style.display = 'flex';
    spinningContent.style.flexDirection = 'column';
    spinningContent.style.width = '100%';
    spinningContent.style.justifyContent = 'space-around';
    spinningContent.style.transition = 'transform 2s cubic-bezier(0.165, 0.84, 0.44, 1)';
    spinningContent.style.transform = 'translateY(0)';

    // ルーレットに表示するダミー項目を作成（結果を複数回表示してアニメーションを滑らかにする）
    const dummyItems = [...items, ...items, ...items, ...items];
    dummyItems.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.textContent = item;
        itemDiv.className = 'py-4 text-center';
        spinningContent.appendChild(itemDiv);
    });

    // 最終結果の項目をランダムに選ぶ
    const randomIndex = Math.floor(Math.random() * items.length);
    const resultItem = items[randomIndex];
    lastResultItem = resultItem;
    
    // 最終結果の項目をルーレットの最後に配置
    const resultDiv = document.createElement('div');
    resultDiv.textContent = resultItem;
    resultDiv.className = 'py-4 text-center text-3xl font-bold bg-white text-pink-500 rounded-lg p-2 m-2';
    spinningContent.appendChild(resultDiv);

    spinningItemsDiv.innerHTML = '';
    spinningItemsDiv.appendChild(spinningContent);
    
    // アニメーションの距離を計算
    const itemHeight = resultDiv.offsetHeight;
    const scrollDistance = spinningContent.scrollHeight - itemHeight * 1.5;
    spinningContent.style.transform = `translateY(-${scrollDistance}px)`;

    setTimeout(() => {
        const finalResultDiv = document.createElement('div');
        finalResultDiv.textContent = resultItem;
        finalResultDiv.className = 'result-text text-3xl font-bold';
        spinningItemsDiv.innerHTML = '';
        spinningItemsDiv.appendChild(finalResultDiv);
        spinButton.disabled = false;
        resultBox.style.height = 'auto'; // 高さを元に戻す
        recordSection.classList.remove('hidden'); // 記録ボタンを表示
    }, 2500); // アニメーション時間より少し長く待つ
});

// 記録ボタンのイベントリスナー
recordButton.addEventListener('click', () => {
    if (lastResultItem) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;

        // 記録済みの場合は上書きせず、新しいエントリを追加
        history.push({
            date: dateString,
            item: lastResultItem
        });
        localStorage.setItem('dietHistory', JSON.stringify(history));
        
        showAlert('記録しました！');
        recordSection.classList.add('hidden');
        renderCalendar(); // カレンダーを更新
    }
});

// カレンダーをレンダリング
function renderCalendar() {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDayOfMonth.getDate();
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = 日曜日, 1 = 月曜日...

    const recordedDates = new Set(history.map(entry => entry.date));

    const html = `
        <div class="calendar-nav mt-8">
            <button id="prev-month">‹</button>
            <span class="text-2xl font-bold">${currentYear}年 ${currentMonth + 1}月</span>
            <button id="next-month">›</button>
        </div>
        <div class="calendar-grid">
            <span class="calendar-weekday">日</span>
            <span class="calendar-weekday">月</span>
            <span class="calendar-weekday">火</span>
            <span class="calendar-weekday">水</span>
            <span class="calendar-weekday">木</span>
            <span class="calendar-weekday">金</span>
            <span class="calendar-weekday">土</span>
            ${Array(startDayOfWeek).fill('<div class="calendar-day"></div>').join('')}
            ${[...Array(daysInMonth).keys()].map(day => {
                const date = day + 1;
                const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
                const isRecorded = recordedDates.has(dateString);
                return `<div class="calendar-day ${isRecorded ? 'recorded-day' : ''}" data-date="${dateString}">${date}</div>`;
            }).join('')}
        </div>
    `;
    calendarContainer.innerHTML = html;

    document.getElementById('prev-month').addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    });

    document.getElementById('next-month').addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    });
}

// カレンダーの日付クリックイベントリスナー
calendarContainer.addEventListener('click', (e) => {
    const target = e.target;
    if (target.classList.contains('recorded-day')) {
        const date = target.dataset.date;
        const recordedItems = history.filter(entry => entry.date === date);
        
        let message = `<b>${date}の記録:</b><br><br>`;
        if (recordedItems.length > 0) {
            recordedItems.forEach((item, index) => {
                message += `- ${item.item}<br>`;
            });
        } else {
            message += 'この日の記録はありません。';
        }
        
        showAlert(message);
    }
});

// 初期表示
renderItems();
renderCalendar();
